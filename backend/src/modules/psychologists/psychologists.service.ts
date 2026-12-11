import {
  AccountStatus,
  Prisma,
  Role,
  VerificationStatus
} from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import {
  PsychologistListQuery,
  UpdatePsychologistProfileInput
} from "./psychologists.schemas";
import {
  roundAverageRating,
  summarizeReviewGroups
} from "../reviews/reviews.rating";

export const psychologistProfileInclude = {
  user: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      city: true
    }
  },
  specialties: { include: { specialty: { select: { id: true, name: true } } } },
  concerns: {
    include: {
      concern: {
        include: { category: { select: { id: true, name: true } } }
      }
    }
  },
  ageGroups: { include: { ageGroup: true } }
} satisfies Prisma.PsychologistProfileInclude;

const publicSearchSelect = {
  id: true,
  photoUrl: true,
  city: true,
  consultationPrice: true,
  experienceYears: true,
  languages: true,
  user: { select: { firstName: true, lastName: true } },
  specialties: {
    select: { specialty: { select: { id: true, name: true } } }
  },
  concerns: {
    select: { concern: { select: { id: true, name: true } } }
  }
} satisfies Prisma.PsychologistProfileSelect;

type PublicSearchProfile = Prisma.PsychologistProfileGetPayload<{
  select: typeof publicSearchSelect;
}>;

export async function getPsychologistRatingSummaries(
  psychologistIds: string[]
) {
  if (psychologistIds.length === 0) return new Map();

  // Read-time aggregates stay accurate after a new review or moderation.
  const groupedReviews = await prisma.review.groupBy({
    by: ["appointmentId", "isHidden"],
    where: {
      appointment: { is: { psychologistId: { in: psychologistIds } } }
    },
    _avg: { rating: true },
    _count: { _all: true }
  });
  if (groupedReviews.length === 0) return new Map();

  const appointments = await prisma.appointment.findMany({
    where: { id: { in: groupedReviews.map(({ appointmentId }) => appointmentId) } },
    select: { id: true, psychologistId: true }
  });

  return summarizeReviewGroups(
    groupedReviews.map((group) => ({
      appointmentId: group.appointmentId,
      isHidden: group.isHidden,
      averageRating: group._avg.rating,
      count: group._count._all
    })),
    new Map(appointments.map(({ id, psychologistId }) => [id, psychologistId]))
  );
}

async function getPsychologistRatingSummary(psychologistId: string) {
  // Compute ratings at read time so new reviews and moderation are reflected immediately.
  const aggregate = await prisma.review.aggregate({
    where: {
      isHidden: false,
      appointment: { is: { psychologistId } }
    },
    _avg: { rating: true },
    _count: { _all: true }
  });
  return {
    averageRating: roundAverageRating(aggregate._avg.rating),
    reviewCount: aggregate._count._all
  };
}

export async function listPublicPsychologists(query: PsychologistListQuery) {
  const page = Number(query.page);
  const limit = Number(query.limit);
  const where: Prisma.PsychologistProfileWhereInput = {
    verificationStatus: VerificationStatus.VERIFIE,
    user: {
      status: AccountStatus.ACTIVE,
      role: Role.PSYCHOLOGIST,
      ...(query.search
        ? {
            OR: [
              { firstName: { contains: query.search, mode: "insensitive" } },
              { lastName: { contains: query.search, mode: "insensitive" } }
            ]
          }
        : {})
    },
    ...(query.city
      ? { city: { contains: query.city, mode: "insensitive" as const } }
      : {}),
    ...(query.specialtyId
      ? { specialties: { some: { specialtyId: query.specialtyId } } }
      : {}),
    ...(query.concernId ? { concerns: { some: { concernId: query.concernId } } } : {}),
    ...(query.ageGroupId
      ? { ageGroups: { some: { ageGroupId: query.ageGroupId } } }
      : {}),
    ...(query.language ? { languages: { has: query.language } } : {}),
    ...(query.priceMin !== undefined || query.priceMax !== undefined
      ? {
          consultationPrice: {
            ...(query.priceMin !== undefined ? { gte: query.priceMin } : {}),
            ...(query.priceMax !== undefined ? { lte: query.priceMax } : {})
          }
        }
      : {})
  };

  const nameOrder: Prisma.PsychologistProfileOrderByWithRelationInput[] = [
    { user: { lastName: "asc" } },
    { user: { firstName: "asc" } }
  ];
  const orderBy: Prisma.PsychologistProfileOrderByWithRelationInput[] =
    query.sort === "price_asc"
      ? [{ consultationPrice: { sort: "asc", nulls: "last" } }, ...nameOrder]
      : query.sort === "price_desc"
        ? [{ consultationPrice: { sort: "desc", nulls: "last" } }, ...nameOrder]
        : query.sort === "experience"
          ? [{ experienceYears: "desc" }, ...nameOrder]
          : nameOrder;

  let profiles: PublicSearchProfile[];
  let total: number;
  let ratingSummaries: Awaited<ReturnType<typeof getPsychologistRatingSummaries>>;

  if (query.minRating !== undefined) {
    const candidates = await prisma.psychologistProfile.findMany({
      where,
      select: { id: true }
    });
    ratingSummaries = await getPsychologistRatingSummaries(
      candidates.map(({ id }) => id)
    );
    const matchingIds = candidates
      .filter(
        ({ id }) =>
          (ratingSummaries.get(id)?.averageRating ?? 0) >= Number(query.minRating)
      )
      .map(({ id }) => id);
    total = matchingIds.length;
    profiles = await prisma.psychologistProfile.findMany({
      where: { ...where, id: { in: matchingIds } },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      select: publicSearchSelect
    });
  } else {
    [profiles, total] = await prisma.$transaction([
      prisma.psychologistProfile.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        select: publicSearchSelect
      }),
      prisma.psychologistProfile.count({ where })
    ]);
    ratingSummaries = await getPsychologistRatingSummaries(
      profiles.map(({ id }) => id)
    );
  }

  return {
    items: profiles.map((profile) => ({
      id: profile.id,
      firstName: profile.user.firstName,
      lastName: profile.user.lastName,
      photoUrl: profile.photoUrl,
      city: profile.city,
      consultationPrice:
        profile.consultationPrice === null ? null : Number(profile.consultationPrice),
      experienceYears: profile.experienceYears,
      languages: profile.languages,
      specialties: profile.specialties.map(({ specialty }) => specialty),
      concerns: profile.concerns.map(({ concern }) => concern),
      averageRating: ratingSummaries.get(profile.id)?.averageRating ?? null,
      reviewCount: ratingSummaries.get(profile.id)?.reviewCount ?? 0
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
  };
}

export async function getPublicPsychologist(id: string, patientId?: string) {
  const profile = await prisma.psychologistProfile.findFirst({
    where: {
      id,
      verificationStatus: VerificationStatus.VERIFIE,
      user: { status: AccountStatus.ACTIVE, role: Role.PSYCHOLOGIST }
    },
    select: {
      id: true,
      biography: true,
      photoUrl: true,
      diplomas: true,
      experienceYears: true,
      consultationPrice: true,
      city: true,
      officeAddress: true,
      languages: true,
      user: { select: { firstName: true, lastName: true } },
      specialties: {
        select: { specialty: { select: { id: true, name: true } } }
      },
      concerns: {
        select: { concern: { select: { id: true, name: true } } }
      },
      ageGroups: {
        select: {
          ageGroup: { select: { id: true, name: true, minAge: true, maxAge: true } }
        }
      }
    }
  });

  if (!profile) {
    throw new AppError(404, "Profil psychologue introuvable.");
  }

  const [ratingSummary, favorite] = await Promise.all([
    getPsychologistRatingSummary(id),
    patientId
      ? prisma.favorite.findUnique({
          where: {
            patientId_psychologistId: { patientId, psychologistId: id }
          },
          select: { id: true }
        })
      : Promise.resolve(null)
  ]);

  return {
    id: profile.id,
    firstName: profile.user.firstName,
    lastName: profile.user.lastName,
    biography: profile.biography,
    photoUrl: profile.photoUrl,
    diplomas: profile.diplomas,
    experienceYears: profile.experienceYears,
    consultationPrice:
      profile.consultationPrice === null ? null : Number(profile.consultationPrice),
    city: profile.city,
    officeAddress: profile.officeAddress,
    languages: profile.languages,
    specialties: profile.specialties.map(({ specialty }) => specialty),
    concerns: profile.concerns.map(({ concern }) => concern),
    ageGroups: profile.ageGroups.map(({ ageGroup }) => ageGroup),
    ...ratingSummary,
    isFavorite: favorite !== null
  };
}

export async function getOwnPsychologistProfile(userId: string) {
  const profile = await prisma.psychologistProfile.findUnique({
    where: { userId },
    include: psychologistProfileInclude
  });
  if (!profile) {
    throw new AppError(404, "Profil psychologue introuvable.");
  }
  return serializeFullProfile(profile);
}

export async function updateOwnPsychologistProfile(
  userId: string,
  input: UpdatePsychologistProfileInput
) {
  return prisma.$transaction(async (transaction) => {
    const profile = await transaction.psychologistProfile.findUnique({
      where: { userId },
      select: {
        id: true,
        diplomas: true,
        licenseNumber: true,
        verificationStatus: true
      }
    });
    if (!profile) {
      throw new AppError(404, "Profil psychologue introuvable.");
    }

    await validateAssociationIds(transaction, input);
    const qualificationsChanged =
      profile.verificationStatus === VerificationStatus.VERIFIE &&
      ((input.diplomas !== undefined && input.diplomas !== profile.diplomas) ||
        (input.licenseNumber !== undefined &&
          input.licenseNumber !== profile.licenseNumber));

    if (input.specialtyIds !== undefined) {
      await transaction.psychologistSpecialty.deleteMany({
        where: { psychologistId: profile.id }
      });
      if (input.specialtyIds.length > 0) {
        await transaction.psychologistSpecialty.createMany({
          data: input.specialtyIds.map((specialtyId) => ({
            psychologistId: profile.id,
            specialtyId
          }))
        });
      }
    }

    if (input.concernIds !== undefined) {
      await transaction.psychologistConcern.deleteMany({
        where: { psychologistId: profile.id }
      });
      if (input.concernIds.length > 0) {
        await transaction.psychologistConcern.createMany({
          data: input.concernIds.map((concernId) => ({
            psychologistId: profile.id,
            concernId
          }))
        });
      }
    }

    if (input.ageGroupIds !== undefined) {
      await transaction.psychologistAgeGroup.deleteMany({
        where: { psychologistId: profile.id }
      });
      if (input.ageGroupIds.length > 0) {
        await transaction.psychologistAgeGroup.createMany({
          data: input.ageGroupIds.map((ageGroupId) => ({
            psychologistId: profile.id,
            ageGroupId
          }))
        });
      }
    }

    const {
      specialtyIds: _specialtyIds,
      concernIds: _concernIds,
      ageGroupIds: _ageGroupIds,
      ...profileFields
    } = input;

    await transaction.psychologistProfile.update({
      where: { id: profile.id },
      data: {
        ...profileFields,
        ...(qualificationsChanged
          ? {
              // Changed qualifications require a fresh manual verification.
              verificationStatus: VerificationStatus.EN_ATTENTE,
              verificationComment: null
            }
          : {})
      }
    });

    if (input.city !== undefined) {
      await transaction.user.update({
        where: { id: userId },
        data: { city: input.city }
      });
    }

    const updatedProfile = await transaction.psychologistProfile.findUniqueOrThrow({
      where: { id: profile.id },
      include: psychologistProfileInclude
    });
    return serializeFullProfile(updatedProfile);
  });
}

export async function submitOwnPsychologistProfile(userId: string) {
  return prisma.$transaction(async (transaction) => {
    const profile = await transaction.psychologistProfile.findUnique({
      where: { userId },
      include: {
        specialties: { select: { specialtyId: true } },
        concerns: { select: { concernId: true } },
        ageGroups: { select: { ageGroupId: true } }
      }
    });
    if (!profile) {
      throw new AppError(404, "Profil psychologue introuvable.");
    }

    const missingFields = [
      !profile.biography?.trim() ? "biography" : null,
      !profile.diplomas?.trim() ? "diplomas" : null,
      !profile.licenseNumber?.trim() ? "licenseNumber" : null,
      profile.consultationPrice === null ? "consultationPrice" : null,
      !profile.city?.trim() ? "city" : null,
      !profile.officeAddress?.trim() ? "officeAddress" : null,
      profile.languages.length === 0 ? "languages" : null,
      profile.specialties.length === 0 ? "specialtyIds" : null,
      profile.concerns.length === 0 ? "concernIds" : null,
      profile.ageGroups.length === 0 ? "ageGroupIds" : null
    ].filter((field): field is string => field !== null);

    if (missingFields.length > 0) {
      throw new AppError(400, "Le profil est incomplet.", { missingFields });
    }

    const submitted = await transaction.psychologistProfile.update({
      where: { id: profile.id },
      data: {
        verificationStatus: VerificationStatus.EN_ATTENTE,
        verificationComment: null
      },
      include: psychologistProfileInclude
    });
    return serializeFullProfile(submitted);
  });
}

async function validateAssociationIds(
  transaction: Prisma.TransactionClient,
  input: UpdatePsychologistProfileInput
): Promise<void> {
  if (input.specialtyIds !== undefined) {
    const existing = await transaction.specialty.findMany({
      where: { id: { in: input.specialtyIds } },
      select: { id: true }
    });
    if (existing.length !== input.specialtyIds.length) {
      throw new AppError(400, "Une ou plusieurs spécialités sont introuvables.");
    }
  }

  if (input.concernIds !== undefined) {
    const existing = await transaction.concern.findMany({
      where: { id: { in: input.concernIds } },
      select: { id: true }
    });
    if (existing.length !== input.concernIds.length) {
      throw new AppError(400, "Un ou plusieurs mots-clés sont introuvables.");
    }
  }

  if (input.ageGroupIds !== undefined) {
    const existing = await transaction.ageGroup.findMany({
      where: { id: { in: input.ageGroupIds } },
      select: { id: true }
    });
    if (existing.length !== input.ageGroupIds.length) {
      throw new AppError(400, "Une ou plusieurs tranches d’âge sont introuvables.");
    }
  }
}

export function serializeFullProfile(
  profile: Prisma.PsychologistProfileGetPayload<{ include: typeof psychologistProfileInclude }>
) {
  const {
    specialties,
    concerns,
    ageGroups,
    consultationPrice,
    ...fields
  } = profile;
  return {
    ...fields,
    consultationPrice: consultationPrice === null ? null : Number(consultationPrice),
    specialties: specialties.map(({ specialty }) => specialty),
    concerns: concerns.map(({ concern }) => ({
      ...concern,
      category: concern.category
    })),
    ageGroups: ageGroups.map(({ ageGroup }) => ageGroup)
  };
}
