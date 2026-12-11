import {
  AccountStatus,
  AvailabilityPreference,
  AvailabilityStatus,
  Language,
  Prisma,
  PrismaClient,
  Role,
  VerificationStatus,
} from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import {
  MatchingCandidateForScore,
  MatchingPreferenceForScore,
  MatchingScoreDetails,
  scoreMatch,
} from "./matching.scoring";
import { MatchingPreferencesInput } from "./matching.schemas";

type MatchingPreferences = MatchingPreferenceForScore & {
  selectedAvailability: AvailabilityPreference[];
};
type MatchingDatabase = PrismaClient | Prisma.TransactionClient;

const preferenceInclude = {
  concerns: {
    select: {
      concernId: true,
      concern: {
        select: {
          id: true,
          name: true,
          specialties: { select: { specialtyId: true } },
        },
      },
    },
  },
} satisfies Prisma.MatchPreferenceInclude;

export async function getSavedPreferences(patientId: string) {
  const preference = await prisma.matchPreference.findUnique({
    where: { patientId },
    include: { concerns: { select: { concernId: true } } },
  });
  if (!preference) {
    throw new AppError(404, "Aucune préférence de matching enregistrée.");
  }
  return serializePreferences(preference);
}

export async function savePreferences(
  patientId: string,
  input: MatchingPreferencesInput,
) {
  const age = resolveAge(input);

  return prisma.$transaction(async (transaction) => {
    await ensureConcernsExist(transaction, input.concernIds);
    const preference = await transaction.matchPreference.upsert({
      where: { patientId },
      update: {
        age,
        city: input.city,
        budgetMin: input.budgetMin,
        budgetMax: input.budgetMax,
        preferredLanguage: input.preferredLanguage,
        selectedAvailability: input.selectedAvailability,
        concerns: {
          deleteMany: {},
          create: input.concernIds.map((concernId) => ({ concernId })),
        },
      },
      create: {
        patientId,
        age,
        city: input.city,
        budgetMin: input.budgetMin,
        budgetMax: input.budgetMax,
        preferredLanguage: input.preferredLanguage,
        selectedAvailability: input.selectedAvailability,
        concerns: {
          create: input.concernIds.map((concernId) => ({ concernId })),
        },
      },
      include: { concerns: { select: { concernId: true } } },
    });
    return serializePreferences(preference);
  });
}

export async function findMatchingPsychologists(
  patientId: string,
  answers?: MatchingPreferencesInput,
) {
  const preferences = answers
    ? await resolveInputPreferences(answers)
    : await loadSavedScoringPreferences(patientId);

  const profiles = await prisma.psychologistProfile.findMany({
    where: {
      verificationStatus: VerificationStatus.VERIFIE,
      user: {
        is: { role: Role.PSYCHOLOGIST, status: AccountStatus.ACTIVE },
      },
    },
    select: {
      id: true,
      photoUrl: true,
      city: true,
      consultationPrice: true,
      experienceYears: true,
      languages: true,
      user: { select: { firstName: true, lastName: true } },
      specialties: {
        select: { specialty: { select: { id: true, name: true } } },
      },
      concerns: {
        select: { concern: { select: { id: true, name: true } } },
      },
      ageGroups: {
        select: { ageGroup: { select: { id: true, name: true } } },
      },
    },
  });

  const ranked = profiles.map((profile) => {
    const candidate: MatchingCandidateForScore = {
      concerns: profile.concerns.map(({ concern }) => concern),
      specialties: profile.specialties.map(({ specialty }) => specialty),
      ageGroups: profile.ageGroups.map(({ ageGroup }) => ageGroup),
      city: profile.city,
      languages: profile.languages,
      consultationPrice:
        profile.consultationPrice === null
          ? null
          : Number(profile.consultationPrice),
    };
    const result = scoreMatch(preferences, candidate);
    return {
      id: profile.id,
      firstName: profile.user.firstName,
      lastName: profile.user.lastName,
      photoUrl: profile.photoUrl,
      city: profile.city,
      consultationPrice: candidate.consultationPrice,
      experienceYears: profile.experienceYears,
      languages: profile.languages,
      specialties: candidate.specialties,
      concerns: candidate.concerns,
      averageRating: null,
      reviewCount: 0,
      score: result.score,
      scoreDetails: result.details satisfies MatchingScoreDetails,
      reasons: result.reasons,
    };
  });

  ranked.sort(
    (left, right) =>
      right.score - left.score ||
      left.lastName.localeCompare(right.lastName, "fr") ||
      left.firstName.localeCompare(right.firstName, "fr"),
  );

  const candidateIds = profiles.map(({ id }) => id);
  const availablePsychologistIds = candidateIds.length
    ? await findAvailablePsychologistIds(
        candidateIds,
        preferences.selectedAvailability,
      )
    : new Set<string>();
  const filtered = ranked.filter(({ id }) => availablePsychologistIds.has(id));
  const availabilityFilterApplied = filtered.length > 0;
  const results = availabilityFilterApplied ? filtered : ranked;

  return {
    items: results.slice(0, 20),
    total: results.length,
    availabilityFilterApplied,
  };
}

async function loadSavedScoringPreferences(
  patientId: string,
): Promise<MatchingPreferences> {
  const preference = await prisma.matchPreference.findUnique({
    where: { patientId },
    include: preferenceInclude,
  });
  if (!preference) {
    throw new AppError(404, "Aucune préférence de matching enregistrée.");
  }

  const ageGroup = await ageGroupForAge(preference.age);
  return {
    concerns: preference.concerns.map(({ concern }) => ({
      id: concern.id,
      name: concern.name,
      specialtyIds: concern.specialties.map(({ specialtyId }) => specialtyId),
    })),
    ageGroup,
    city: preference.city,
    preferredLanguage: preference.preferredLanguage,
    budgetMin:
      preference.budgetMin === null ? null : Number(preference.budgetMin),
    budgetMax:
      preference.budgetMax === null ? null : Number(preference.budgetMax),
    selectedAvailability: preference.selectedAvailability,
  };
}

async function resolveInputPreferences(
  input: MatchingPreferencesInput,
): Promise<MatchingPreferences> {
  const age = resolveAge(input);
  const concerns = await loadScoringConcerns(prisma, input.concernIds);
  const ageGroup = await ageGroupForAge(age);
  return {
    concerns,
    ageGroup,
    city: input.city,
    preferredLanguage: input.preferredLanguage,
    budgetMin: input.budgetMin,
    budgetMax: input.budgetMax,
    selectedAvailability: input.selectedAvailability,
  };
}

async function loadScoringConcerns(
  database: MatchingDatabase,
  concernIds: string[],
): Promise<MatchingPreferenceForScore["concerns"]> {
  const concerns = await database.concern.findMany({
    where: { id: { in: concernIds } },
    select: {
      id: true,
      name: true,
      specialties: { select: { specialtyId: true } },
    },
  });
  if (concerns.length !== concernIds.length) {
    throw new AppError(404, "Un ou plusieurs mots-clés sont introuvables.");
  }
  return concerns.map(({ id, name, specialties }) => ({
    id,
    name,
    specialtyIds: specialties.map(({ specialtyId }) => specialtyId),
  }));
}

async function ensureConcernsExist(
  database: MatchingDatabase,
  concernIds: string[],
): Promise<void> {
  const count = await database.concern.count({
    where: { id: { in: concernIds } },
  });
  if (count !== concernIds.length) {
    throw new AppError(404, "Un ou plusieurs mots-clés sont introuvables.");
  }
}

async function ageGroupForAge(
  age: number | null,
): Promise<{ id: string; name: string } | null> {
  if (age === null) return null;
  return prisma.ageGroup.findFirst({
    where: {
      minAge: { lte: age },
      OR: [{ maxAge: null }, { maxAge: { gte: age } }],
    },
    orderBy: { minAge: "desc" },
    select: { id: true, name: true },
  });
}

function resolveAge(input: MatchingPreferencesInput): number {
  if (input.age !== undefined) return input.age;
  const birthDate = new Date(`${input.dateOfBirth}T00:00:00.000Z`);
  const { date: today } = tunisNow();
  const currentDate = new Date(`${today}T00:00:00.000Z`);
  if (birthDate > currentDate) {
    throw new AppError(400, "La date de naissance ne peut pas être dans le futur.");
  }
  let age = currentDate.getUTCFullYear() - birthDate.getUTCFullYear();
  const birthdayHasPassed =
    currentDate.getUTCMonth() > birthDate.getUTCMonth() ||
    (currentDate.getUTCMonth() === birthDate.getUTCMonth() &&
      currentDate.getUTCDate() >= birthDate.getUTCDate());
  if (!birthdayHasPassed) age -= 1;
  if (age > 120) {
    throw new AppError(400, "L'âge calculé ne peut pas dépasser 120 ans.");
  }
  return age;
}

async function findAvailablePsychologistIds(
  psychologistIds: string[],
  periods: AvailabilityPreference[],
): Promise<Set<string>> {
  const now = tunisNow();
  const today = new Date(`${now.date}T00:00:00.000Z`);
  const timeFilters = periods
    .filter((period) => period !== AvailabilityPreference.FLEXIBLE)
    .map((period) => {
      if (period === AvailabilityPreference.MORNING) {
        return { startTime: { lt: timeValue("12:00") } };
      }
      if (period === AvailabilityPreference.AFTERNOON) {
        return {
          startTime: { gte: timeValue("12:00"), lt: timeValue("18:00") },
        };
      }
      return { startTime: { gte: timeValue("18:00") } };
    });
  const hasFlexiblePeriod = periods.includes(AvailabilityPreference.FLEXIBLE);

  const slots = await prisma.availability.findMany({
    where: {
      psychologistId: { in: psychologistIds },
      status: AvailabilityStatus.AVAILABLE,
      AND: [
        {
          OR: [
            { date: { gt: today } },
            { date: today, startTime: { gt: timeValue(now.time) } },
          ],
        },
        ...(!hasFlexiblePeriod && timeFilters.length > 0
          ? [{ OR: timeFilters }]
          : []),
      ],
    },
    distinct: ["psychologistId"],
    select: { psychologistId: true },
  });
  return new Set(slots.map(({ psychologistId }) => psychologistId));
}

function tunisNow(): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Tunis",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return {
    date: `${value("year")}-${value("month")}-${value("day")}`,
    time: `${value("hour")}:${value("minute")}`,
  };
}

function timeValue(value: string): Date {
  const [hour, minute] = value.split(":").map(Number);
  return new Date(Date.UTC(1970, 0, 1, hour, minute));
}

function serializePreferences<
  T extends {
    age: number | null;
    city: string | null;
    budgetMin: Prisma.Decimal | null;
    budgetMax: Prisma.Decimal | null;
    preferredLanguage: Language | null;
    selectedAvailability: AvailabilityPreference[];
    concerns: { concernId: string }[];
  },
>(preference: T) {
  return {
    age: preference.age,
    city: preference.city,
    budgetMin:
      preference.budgetMin === null ? null : Number(preference.budgetMin),
    budgetMax:
      preference.budgetMax === null ? null : Number(preference.budgetMax),
    preferredLanguage: preference.preferredLanguage,
    selectedAvailability: preference.selectedAvailability,
    concernIds: preference.concerns.map(({ concernId }) => concernId),
  };
}
