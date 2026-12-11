import bcrypt from "bcryptjs";
import {
  AccountStatus,
  AppointmentStatus,
  AvailabilityPreference,
  AvailabilityStatus,
  Language,
  PrismaClient,
  Role,
  VerificationStatus
} from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  { name: "Émotions", concerns: ["Stress", "Anxiété", "Tristesse"] },
  { name: "Sommeil", concerns: ["Insomnie", "Difficultés de sommeil"] },
  { name: "Relations", concerns: ["Relations familiales", "Relations amoureuses"] },
  { name: "Vie professionnelle", concerns: ["Burnout", "Stress professionnel"] },
  { name: "Développement personnel", concerns: ["Confiance en soi", "Estime de soi"] },
  { name: "Études", concerns: ["Stress académique", "Pression des examens"] }
];

const specialtyNames = [
  "TCC",
  "Psychologie clinique",
  "Thérapie de couple",
  "Thérapie familiale",
  "Thérapie systémique",
  "Psychologie du travail",
  "Psychologie de l'enfant et de l'adolescent"
];

const concernSpecialtyLinks = [
  { concern: "Stress", specialties: ["TCC", "Psychologie clinique"] },
  { concern: "Insomnie", specialties: ["TCC"] },
  { concern: "Difficultés de sommeil", specialties: ["TCC"] },
  { concern: "Anxiété", specialties: ["TCC", "Psychologie clinique"] },
  { concern: "Relations amoureuses", specialties: ["Thérapie de couple", "Thérapie systémique"] },
  { concern: "Relations familiales", specialties: ["Thérapie familiale", "Thérapie systémique"] },
  { concern: "Burnout", specialties: ["Psychologie du travail", "TCC"] },
  { concern: "Stress professionnel", specialties: ["Psychologie du travail", "TCC"] },
  { concern: "Tristesse", specialties: ["TCC", "Psychologie clinique"] },
  { concern: "Confiance en soi", specialties: ["Psychologie clinique", "TCC"] },
  { concern: "Estime de soi", specialties: ["Psychologie clinique", "TCC"] },
  {
    concern: "Stress académique",
    specialties: ["Psychologie de l'enfant et de l'adolescent", "TCC"]
  },
  {
    concern: "Pression des examens",
    specialties: ["Psychologie de l'enfant et de l'adolescent", "TCC"]
  }
];

const ageGroups = [
  { name: "Enfants", minAge: 0, maxAge: 12 },
  { name: "Adolescents", minAge: 13, maxAge: 17 },
  { name: "Adultes", minAge: 18, maxAge: 64 },
  { name: "Personnes âgées", minAge: 65, maxAge: null }
];

const psychologists = [
  {
    email: "amira.benyoussef@example.tn",
    firstName: "Amira",
    lastName: "Ben Youssef",
    city: "Tunis",
    photoUrl: "https://i.pravatar.cc/300?img=47",
    biography: "Psychologue fictive spécialisée en thérapies cognitives et comportementales.",
    officeAddress: "12 avenue Habib Bourguiba, Tunis",
    diplomas: "Master fictif en psychologie clinique",
    licenseNumber: "TN-PSY-1001",
    experienceYears: 8,
    consultationPrice: "80.00",
    languages: [Language.AR, Language.FR, Language.EN],
    specialties: ["TCC", "Psychologie clinique"],
    concerns: ["Stress", "Anxiété", "Insomnie", "Burnout"],
    ageGroups: ["Adultes", "Adolescents"],
    verificationStatus: VerificationStatus.VERIFIE,
    verificationComment: null
  },
  {
    email: "leila.trabelsi@example.tn",
    firstName: "Leila",
    lastName: "Trabelsi",
    city: "Sfax",
    photoUrl: "https://i.pravatar.cc/300?img=12",
    biography: "Psychologue fictive spécialisée dans l'accompagnement familial.",
    officeAddress: "8 rue de la République, Sfax",
    diplomas: "Master fictif en psychologie",
    licenseNumber: "TN-PSY-1002",
    experienceYears: 12,
    consultationPrice: "65.00",
    languages: [Language.AR, Language.FR],
    specialties: ["Psychologie clinique", "Thérapie familiale", "Thérapie systémique"],
    concerns: ["Tristesse", "Relations familiales", "Confiance en soi"],
    ageGroups: ["Enfants", "Adolescents", "Adultes"],
    verificationStatus: VerificationStatus.VERIFIE,
    verificationComment: null
  },
  {
    email: "sami.gharbi@example.tn",
    firstName: "Sami",
    lastName: "Gharbi",
    city: "Sousse",
    photoUrl: "https://i.pravatar.cc/300?img=33",
    biography: "Psychologue fictif spécialisé en psychologie du travail et thérapie de couple.",
    officeAddress: "21 avenue Mohamed V, Sousse",
    diplomas: "Master fictif en psychologie du travail",
    licenseNumber: "TN-PSY-1003",
    experienceYears: 5,
    consultationPrice: "100.00",
    languages: [Language.AR, Language.EN],
    specialties: ["Psychologie du travail", "Thérapie de couple"],
    concerns: ["Burnout", "Stress professionnel", "Relations amoureuses", "Pression des examens"],
    ageGroups: ["Adolescents", "Adultes", "Personnes âgées"],
    verificationStatus: VerificationStatus.VERIFIE,
    verificationComment: null
  },
  {
    email: "ines.khemiri@example.tn",
    firstName: "Ines",
    lastName: "Khemiri",
    city: "Ariana",
    photoUrl: "https://i.pravatar.cc/300?img=44",
    biography: "Psychologue fictive accompagnant les adultes dans la gestion du stress.",
    officeAddress: "5 avenue de l'Indépendance, Ariana",
    diplomas: "Master fictif en psychologie clinique",
    licenseNumber: "TN-PSY-1004",
    experienceYears: 6,
    consultationPrice: "70.00",
    languages: [Language.AR, Language.FR],
    specialties: ["Psychologie clinique", "TCC"],
    concerns: ["Stress", "Anxiété", "Confiance en soi"],
    ageGroups: ["Adultes"],
    verificationStatus: VerificationStatus.EN_ATTENTE,
    verificationComment: null
  },
  {
    email: "walid.mansouri@example.tn",
    firstName: "Walid",
    lastName: "Mansouri",
    city: "Nabeul",
    photoUrl: "https://i.pravatar.cc/300?img=56",
    biography: "Psychologue fictif spécialisé dans l'accompagnement des jeunes adultes.",
    officeAddress: "18 rue de la République, Nabeul",
    diplomas: "Master fictif en psychologie",
    licenseNumber: "TN-PSY-1005",
    experienceYears: 4,
    consultationPrice: "90.00",
    languages: [Language.AR, Language.EN],
    specialties: ["Psychologie de l'enfant et de l'adolescent", "TCC"],
    concerns: ["Stress académique", "Pression des examens"],
    ageGroups: ["Adolescents", "Adultes"],
    verificationStatus: VerificationStatus.EN_ATTENTE,
    verificationComment: null
  },
  {
    email: "sana.benamor@example.tn",
    firstName: "Sana",
    lastName: "Ben Amor",
    city: "Tunis",
    photoUrl: "https://i.pravatar.cc/300?img=68",
    biography: "Psychologue fictive proposant un accompagnement individuel et familial.",
    officeAddress: "22 rue de Marseille, Tunis",
    diplomas: null,
    licenseNumber: null,
    experienceYears: 3,
    consultationPrice: "60.00",
    languages: [Language.AR, Language.FR, Language.EN],
    specialties: ["Thérapie familiale", "Thérapie systémique"],
    concerns: ["Relations familiales", "Relations amoureuses"],
    ageGroups: ["Adultes"],
    verificationStatus: VerificationStatus.A_COMPLETER,
    verificationComment: "Veuillez compléter vos diplômes et votre numéro d'enregistrement."
  }
];

function dateOffset(daysFromToday: number): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Tunis",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + daysFromToday);
  return date;
}

function timeOfDay(hour: number): Date {
  return new Date(Date.UTC(1970, 0, 1, hour));
}

function tunisDateTime(date: Date, hour: number): Date {
  // PostgreSQL stores the appointment instant in UTC; Tunisia is UTC+1.
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), hour - 1)
  );
}

function ageOnDate(dateOfBirth: Date, today: Date): number {
  let age = today.getUTCFullYear() - dateOfBirth.getUTCFullYear();
  const birthdayHasPassed =
    today.getUTCMonth() > dateOfBirth.getUTCMonth() ||
    (today.getUTCMonth() === dateOfBirth.getUTCMonth() &&
      today.getUTCDate() >= dateOfBirth.getUTCDate());
  if (!birthdayHasPassed) age -= 1;
  return age;
}

async function upsertAvailability(input: {
  psychologistId: string;
  date: Date;
  startTime: Date;
  endTime: Date;
  status: AvailabilityStatus;
}) {
  const existing = await prisma.availability.findFirst({
    where: {
      psychologistId: input.psychologistId,
      date: input.date,
      startTime: input.startTime
    }
  });

  if (existing) {
    return prisma.availability.update({
      where: { id: existing.id },
      data: { endTime: input.endTime, status: input.status }
    });
  }

  return prisma.availability.create({ data: input });
}

async function upsertSeedAppointment(input: {
  patientId: string;
  psychologistId: string;
  availabilityId: string;
  appointmentDate: Date;
  status: AppointmentStatus;
}) {
  const existing = await prisma.appointment.findFirst({
    where: { patientId: input.patientId, availabilityId: input.availabilityId }
  });

  if (existing) {
    return prisma.appointment.update({
      where: { id: existing.id },
      data: input
    });
  }

  return prisma.appointment.create({ data: input });
}

async function removeLegacySeedRows(): Promise<void> {
  const legacySlots = await prisma.availability.findMany({
    where: { id: { startsWith: "seed-availability-" } },
    select: { id: true }
  });

  await prisma.appointment.deleteMany({
    where: { id: { startsWith: "seed-appointment-" } }
  });

  if (legacySlots.length > 0) {
    const legacySlotIds = legacySlots.map((slot) => slot.id);
    await prisma.appointment.deleteMany({
      where: { availabilityId: { in: legacySlotIds } }
    });
    await prisma.availability.deleteMany({
      where: { id: { in: legacySlotIds } }
    });
  }
}

async function seed(): Promise<void> {
  // Remove only demo slots created by the old seed with non-CUID IDs.
  await removeLegacySeedRows();

  for (const group of ageGroups) {
    await prisma.ageGroup.upsert({
      where: { name: group.name },
      update: { minAge: group.minAge, maxAge: group.maxAge },
      create: group
    });
  }

  for (const name of specialtyNames) {
    await prisma.specialty.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }

  const concernsByName = new Map<string, string>();
  for (const categoryData of categories) {
    const category = await prisma.concernCategory.upsert({
      where: { name: categoryData.name },
      update: {},
      create: { name: categoryData.name }
    });

    for (const name of categoryData.concerns) {
      const concern = await prisma.concern.upsert({
        where: { name },
        update: {},
        create: { name, categoryId: category.id }
      });
      concernsByName.set(name, concern.id);
    }
  }

  const specialtiesByName = new Map(
    (await prisma.specialty.findMany()).map((specialty) => [specialty.name, specialty.id])
  );

  for (const link of concernSpecialtyLinks) {
    const concernId = concernsByName.get(link.concern);
    if (!concernId) {
      throw new Error(`Unknown concern in specialty links: ${link.concern}`);
    }

    for (const specialtyName of link.specialties) {
      const specialtyId = specialtiesByName.get(specialtyName);
      if (!specialtyId) {
        throw new Error(`Unknown specialty in concern links: ${specialtyName}`);
      }

      await prisma.concernSpecialty.upsert({
        where: { concernId_specialtyId: { concernId, specialtyId } },
        update: {},
        create: { concernId, specialtyId }
      });
    }
  }

  // All fictitious seed accounts use the plain password Password123!.
  const passwordHash = await bcrypt.hash("Password123!", 10);
  await prisma.user.upsert({
    where: { email: "admin@example.tn" },
    update: { firstName: "Admin", lastName: "Tammini", role: Role.ADMIN, status: AccountStatus.ACTIVE },
    create: {
      firstName: "Admin",
      lastName: "Tammini",
      email: "admin@example.tn",
      passwordHash,
      role: Role.ADMIN
    }
  });

  const demoPatient = await prisma.user.upsert({
    where: { email: "patient@example.tn" },
    update: { firstName: "Nour", lastName: "Patient", role: Role.PATIENT, status: AccountStatus.ACTIVE },
    create: {
      firstName: "Nour",
      lastName: "Patient",
      email: "patient@example.tn",
      passwordHash,
      role: Role.PATIENT,
      dateOfBirth: new Date("1998-06-15"),
      city: "Tunis"
    }
  });

  const demoConcerns = ["Anxiété", "Insomnie"].map((name) => {
    const concernId = concernsByName.get(name);
    if (!concernId) {
      throw new Error(`Unknown demo preference concern: ${name}`);
    }
    return concernId;
  });
  const today = dateOffset(0);
  const preferenceData = {
    age: demoPatient.dateOfBirth
      ? ageOnDate(demoPatient.dateOfBirth, today)
      : null,
    city: "Tunis",
    budgetMin: "50.00",
    budgetMax: "80.00",
    preferredLanguage: Language.FR,
    selectedAvailability: [AvailabilityPreference.MORNING]
  };
  await prisma.matchPreference.upsert({
    where: { patientId: demoPatient.id },
    update: {
      ...preferenceData,
      concerns: {
        deleteMany: {},
        create: demoConcerns.map((concernId) => ({ concernId }))
      }
    },
    create: {
      patientId: demoPatient.id,
      ...preferenceData,
      concerns: {
        create: demoConcerns.map((concernId) => ({ concernId }))
      }
    }
  });

  const verifiedProfiles: Array<{ id: string }> = [];
  const firstVerifiedSchedule: Array<{ id: string; date: Date; hour: number }> = [];

  for (const [psychologistIndex, data] of psychologists.entries()) {
    const user = await prisma.user.upsert({
      where: { email: data.email },
      update: {
        firstName: data.firstName,
        lastName: data.lastName,
        role: Role.PSYCHOLOGIST,
        status: AccountStatus.ACTIVE,
        city: data.city
      },
      create: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        passwordHash,
        role: Role.PSYCHOLOGIST,
        city: data.city
      }
    });

    const profile = await prisma.psychologistProfile.upsert({
      where: { userId: user.id },
      update: {
        biography: data.biography,
        photoUrl: data.photoUrl,
        diplomas: data.diplomas,
        licenseNumber: data.licenseNumber,
        experienceYears: data.experienceYears,
        consultationPrice: data.consultationPrice,
        city: data.city,
        officeAddress: data.officeAddress,
        languages: data.languages,
        verificationStatus: data.verificationStatus,
        verificationComment: data.verificationComment
      },
      create: {
        userId: user.id,
        biography: data.biography,
        photoUrl: data.photoUrl,
        diplomas: data.diplomas,
        licenseNumber: data.licenseNumber,
        experienceYears: data.experienceYears,
        consultationPrice: data.consultationPrice,
        city: data.city,
        officeAddress: data.officeAddress,
        languages: data.languages,
        verificationStatus: data.verificationStatus,
        verificationComment: data.verificationComment
      }
    });

    for (const specialtyName of data.specialties) {
      const specialtyId = specialtiesByName.get(specialtyName);
      if (!specialtyId) {
        throw new Error(`Unknown specialty in psychologist data: ${specialtyName}`);
      }

      await prisma.psychologistSpecialty.upsert({
        where: {
          psychologistId_specialtyId: { psychologistId: profile.id, specialtyId }
        },
        update: {},
        create: { psychologistId: profile.id, specialtyId }
      });
    }

    for (const concernName of data.concerns) {
      const concernId = concernsByName.get(concernName);
      if (!concernId) {
        throw new Error(`Unknown concern in psychologist data: ${concernName}`);
      }

      await prisma.psychologistConcern.upsert({
        where: {
          psychologistId_concernId: { psychologistId: profile.id, concernId }
        },
        update: {},
        create: { psychologistId: profile.id, concernId }
      });
    }

    for (const ageGroupName of data.ageGroups) {
      const ageGroup = await prisma.ageGroup.findUniqueOrThrow({ where: { name: ageGroupName } });
      await prisma.psychologistAgeGroup.upsert({
        where: {
          psychologistId_ageGroupId: { psychologistId: profile.id, ageGroupId: ageGroup.id }
        },
        update: {},
        create: { psychologistId: profile.id, ageGroupId: ageGroup.id }
      });
    }

    if (data.verificationStatus === VerificationStatus.VERIFIE) {
      verifiedProfiles.push({ id: profile.id });
      for (let day = 1; day <= 14; day += 1) {
        const date = dateOffset(day);
        const hours = [9, 14, 18];
        for (const [part, hour] of hours.entries()) {
          const availability = await upsertAvailability({
            psychologistId: profile.id,
            date,
            startTime: timeOfDay(hour),
            endTime: timeOfDay(hour + 1),
            status: AvailabilityStatus.AVAILABLE
          });
          if (psychologistIndex === 0) {
            firstVerifiedSchedule.push({ id: availability.id, date, hour });
          }
        }
      }
    }
  }

  const primaryPsychologist = verifiedProfiles[0];
  if (!primaryPsychologist) {
    throw new Error("At least one verified demo psychologist is required for appointment seeds.");
  }

  const futureAppointment = (status: AppointmentStatus, slotIndex: number) => {
    const slot = firstVerifiedSchedule[slotIndex];
    if (!slot) {
      throw new Error(`Missing future demo slot at index ${slotIndex}.`);
    }
    return { availabilityId: slot.id, date: slot.date, hour: slot.hour, status };
  };

  const seededAppointments: Array<{
    availabilityId: string;
    date: Date;
    hour: number;
    status: AppointmentStatus;
  }> = [
    futureAppointment(AppointmentStatus.PENDING, 0),
    futureAppointment(AppointmentStatus.CONFIRMED, 4),
    futureAppointment(AppointmentStatus.REFUSED, 8),
    futureAppointment(AppointmentStatus.CANCELLED, 9)
  ];

  const historicalAppointments: Array<{
    date: Date;
    hour: number;
    status: AppointmentStatus;
    review?: { rating: number; comment: string | null; isHidden: boolean };
  }> = [
    {
      date: dateOffset(-3),
      hour: 9,
      status: AppointmentStatus.COMPLETED,
      review: {
        rating: 5,
        comment: "Une écoute attentive et un accompagnement très utile.",
        isHidden: false
      }
    },
    {
      date: dateOffset(-7),
      hour: 14,
      status: AppointmentStatus.COMPLETED,
      review: { rating: 4, comment: null, isHidden: false }
    },
    {
      date: dateOffset(-14),
      hour: 9,
      status: AppointmentStatus.COMPLETED,
      review: {
        rating: 1,
        comment: "Avis masqué de démonstration.",
        isHidden: true
      }
    },
    {
      date: dateOffset(-10),
      hour: 18,
      status: AppointmentStatus.NO_SHOW
    }
  ];

  const historicalAvailabilityIds: string[] = [];
  for (const appointment of historicalAppointments) {
    const availability = await upsertAvailability({
      psychologistId: primaryPsychologist.id,
      date: appointment.date,
      startTime: timeOfDay(appointment.hour),
      endTime: timeOfDay(appointment.hour + 1),
      status: AvailabilityStatus.BOOKED
    });
    historicalAvailabilityIds.push(availability.id);
  }

  for (const appointment of seededAppointments) {
    const availability = await prisma.availability.update({
      where: { id: appointment.availabilityId },
      data: {
        status: appointment.status === AppointmentStatus.CONFIRMED
          ? AvailabilityStatus.BOOKED
          : AvailabilityStatus.AVAILABLE
      }
    });
    await upsertSeedAppointment({
      patientId: demoPatient.id,
      psychologistId: primaryPsychologist.id,
      availabilityId: availability.id,
      appointmentDate: tunisDateTime(appointment.date, appointment.hour),
      status: appointment.status
    });
  }

  for (const [index, appointment] of historicalAppointments.entries()) {
    const savedAppointment = await upsertSeedAppointment({
      patientId: demoPatient.id,
      psychologistId: primaryPsychologist.id,
      availabilityId: historicalAvailabilityIds[index],
      appointmentDate: tunisDateTime(appointment.date, appointment.hour),
      status: appointment.status
    });

    if (appointment.review) {
      await prisma.review.upsert({
        where: { appointmentId: savedAppointment.id },
        update: appointment.review,
        create: {
          appointmentId: savedAppointment.id,
          ...appointment.review
        }
      });
    }
  }

  for (const psychologist of verifiedProfiles.slice(0, 2)) {
    await prisma.favorite.upsert({
      where: {
        patientId_psychologistId: {
          patientId: demoPatient.id,
          psychologistId: psychologist.id
        }
      },
      update: {},
      create: {
        patientId: demoPatient.id,
        psychologistId: psychologist.id
      }
    });
  }
}

seed()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
