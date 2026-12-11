import {
  AccountStatus,
  Prisma,
  Role,
  VerificationStatus,
} from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import { getPsychologistRatingSummaries } from "../psychologists/psychologists.service";
import { CreateFavoriteInput } from "./favorites.schemas";
import {
  assertFavoriteDoesNotExist,
  assertFavoriteTargetEligible,
  assertFavoriteWasRemoved,
} from "./favorites.rules";

export async function listFavorites(patientId: string) {
  const favorites = await prisma.favorite.findMany({
    where: {
      patientId,
      psychologist: {
        is: {
          verificationStatus: VerificationStatus.VERIFIE,
          user: {
            is: { status: AccountStatus.ACTIVE, role: Role.PSYCHOLOGIST },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    select: {
      psychologist: {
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
        },
      },
    },
  });

  const psychologistIds = favorites.map(({ psychologist }) => psychologist.id);
  const ratingSummaries = await getPsychologistRatingSummaries(psychologistIds);

  return favorites.map(({ psychologist }) => ({
    id: psychologist.id,
    firstName: psychologist.user.firstName,
    lastName: psychologist.user.lastName,
    photoUrl: psychologist.photoUrl,
    city: psychologist.city,
    consultationPrice:
      psychologist.consultationPrice === null
        ? null
        : Number(psychologist.consultationPrice),
    experienceYears: psychologist.experienceYears,
    languages: psychologist.languages,
    specialties: psychologist.specialties.map(({ specialty }) => specialty),
    concerns: psychologist.concerns.map(({ concern }) => concern),
    averageRating: ratingSummaries.get(psychologist.id)?.averageRating ?? null,
    reviewCount: ratingSummaries.get(psychologist.id)?.reviewCount ?? 0,
    isFavorite: true,
  }));
}

export async function addFavorite(
  patientId: string,
  input: CreateFavoriteInput,
) {
  try {
    return await prisma.$transaction(async (transaction) => {
      const profile = await transaction.psychologistProfile.findUnique({
        where: { id: input.psychologistId },
        select: {
          verificationStatus: true,
          user: { select: { status: true, role: true } },
        },
      });
      assertFavoriteTargetEligible(
        profile
          ? {
              verificationStatus: profile.verificationStatus,
              accountStatus: profile.user.status,
              role: profile.user.role,
            }
          : null,
      );

      const existing = await transaction.favorite.findUnique({
        where: {
          patientId_psychologistId: {
            patientId,
            psychologistId: input.psychologistId,
          },
        },
        select: { id: true },
      });
      assertFavoriteDoesNotExist(existing !== null);

      return transaction.favorite.create({
        data: { patientId, psychologistId: input.psychologistId },
        select: {
          id: true,
          patientId: true,
          psychologistId: true,
          createdAt: true,
        },
      });
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(409, "Ce psychologue figure déjà dans vos favoris.");
    }
    throw error;
  }
}

export async function removeFavorite(
  patientId: string,
  psychologistId: string,
) {
  const result = await prisma.favorite.deleteMany({
    where: { patientId, psychologistId },
  });
  assertFavoriteWasRemoved(result.count);
  return { psychologistId, removed: true };
}
