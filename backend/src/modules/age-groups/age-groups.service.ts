import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import { rethrowReferenceDataError } from "../../utils/reference-data-errors";
import {
  AgeGroupListQuery,
  CreateAgeGroupInput,
  UpdateAgeGroupInput
} from "./age-groups.schemas";

const duplicateMessage = "Une tranche d'âge porte déjà ce nom.";
const usedMessage = "Cette tranche d'âge est encore utilisée.";

export function listAgeGroups(query: AgeGroupListQuery) {
  return prisma.ageGroup.findMany({
    where: query.search
      ? { name: { contains: query.search, mode: "insensitive" } }
      : undefined,
    orderBy: { name: "asc" }
  });
}

export async function getAgeGroup(id: string) {
  const ageGroup = await prisma.ageGroup.findUnique({ where: { id } });
  if (!ageGroup) {
    throw new AppError(404, "Tranche d'âge introuvable.");
  }
  return ageGroup;
}

export async function createAgeGroup(input: CreateAgeGroupInput) {
  try {
    return await prisma.ageGroup.create({ data: input });
  } catch (error) {
    rethrowReferenceDataError(error, duplicateMessage, usedMessage);
  }
}

export async function updateAgeGroup(id: string, input: UpdateAgeGroupInput) {
  const existing = await prisma.ageGroup.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, "Tranche d'âge introuvable.");
  }

  const minAge = input.minAge ?? existing.minAge;
  const maxAge = input.maxAge === undefined ? existing.maxAge : input.maxAge;
  if (maxAge !== null && minAge > maxAge) {
    throw new AppError(
      400,
      "L'âge maximum doit être supérieur ou égal à l'âge minimum."
    );
  }

  try {
    return await prisma.ageGroup.update({ where: { id }, data: input });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw new AppError(404, "Tranche d'âge introuvable.");
    }
    rethrowReferenceDataError(error, duplicateMessage, usedMessage);
  }
}

export async function deleteAgeGroup(id: string): Promise<void> {
  await prisma.$transaction(async (transaction) => {
    const ageGroup = await transaction.ageGroup.findUnique({
      where: { id },
      select: { id: true }
    });
    if (!ageGroup) {
      throw new AppError(404, "Tranche d'âge introuvable.");
    }

    const useCount = await transaction.psychologistAgeGroup.count({
      where: { ageGroupId: id }
    });
    if (useCount > 0) {
      throw new AppError(409, usedMessage);
    }

    await transaction.ageGroup.delete({ where: { id } });
  });
}
