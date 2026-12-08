import bcrypt from "bcryptjs";
import {
  AccountStatus,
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
  { concern: "Anxiété", specialties: ["TCC", "Psychologie clinique"] },
  { concern: "Tristesse", specialties: ["TCC", "Psychologie clinique"] },
  { concern: "Insomnie", specialties: ["TCC"] },
  { concern: "Difficultés de sommeil", specialties: ["TCC"] },
  { concern: "Relations familiales", specialties: ["Thérapie familiale", "Thérapie systémique"] },
  { concern: "Relations amoureuses", specialties: ["Thérapie de couple", "Thérapie systémique"] },
  { concern: "Burnout", specialties: ["Psychologie du travail", "TCC"] },
  { concern: "Stress professionnel", specialties: ["Psychologie du travail", "TCC"] },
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
    availabilityStartHour: 9
  },
  {
    email: "leila.trabelsi@example.tn",
    firstName: "Leila",
    lastName: "Trabelsi",
    city: "Sfax",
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
    availabilityStartHour: 13
  },
  {
    email: "sami.gharbi@example.tn",
    firstName: "Sami",
    lastName: "Gharbi",
    city: "Sousse",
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
    availabilityStartHour: 17
  }
];

function futureDate(daysAhead: number): Date {
  const date = new Date();
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() + daysAhead));
}

function timeOfDay(hour: number): Date {
  return new Date(Date.UTC(1970, 0, 1, hour));
}

async function seed(): Promise<void> {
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
      id: "seed-admin",
      firstName: "Admin",
      lastName: "Tammini",
      email: "admin@example.tn",
      passwordHash,
      role: Role.ADMIN
    }
  });

  await prisma.user.upsert({
    where: { email: "patient@example.tn" },
    update: { firstName: "Nour", lastName: "Patient", role: Role.PATIENT, status: AccountStatus.ACTIVE },
    create: {
      id: "seed-patient",
      firstName: "Nour",
      lastName: "Patient",
      email: "patient@example.tn",
      passwordHash,
      role: Role.PATIENT,
      dateOfBirth: new Date("1998-06-15"),
      city: "Tunis"
    }
  });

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
        id: `seed-psychologist-${psychologistIndex + 1}`,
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
        diplomas: data.diplomas,
        licenseNumber: data.licenseNumber,
        experienceYears: data.experienceYears,
        consultationPrice: data.consultationPrice,
        city: data.city,
        officeAddress: data.officeAddress,
        languages: data.languages,
        verificationStatus: VerificationStatus.VERIFIE
      },
      create: {
        userId: user.id,
        biography: data.biography,
        diplomas: data.diplomas,
        licenseNumber: data.licenseNumber,
        experienceYears: data.experienceYears,
        consultationPrice: data.consultationPrice,
        city: data.city,
        officeAddress: data.officeAddress,
        languages: data.languages,
        verificationStatus: VerificationStatus.VERIFIE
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

    for (let slot = 0; slot < 3; slot += 1) {
      const id = `seed-availability-${psychologistIndex + 1}-${slot + 1}`;
      await prisma.availability.upsert({
        where: { id },
        update: {
          date: futureDate(2 + slot * 2),
          startTime: timeOfDay(data.availabilityStartHour),
          endTime: timeOfDay(data.availabilityStartHour + 1),
          status: AvailabilityStatus.AVAILABLE
        },
        create: {
          id,
          psychologistId: profile.id,
          date: futureDate(2 + slot * 2),
          startTime: timeOfDay(data.availabilityStartHour),
          endTime: timeOfDay(data.availabilityStartHour + 1),
          status: AvailabilityStatus.AVAILABLE
        }
      });
    }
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
