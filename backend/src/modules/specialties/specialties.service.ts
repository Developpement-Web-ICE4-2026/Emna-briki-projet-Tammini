import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import { rethrowReferenceDataError } from "../../utils/reference-data-errors";
import {
  CreateSpecialtyInput,
  SpecialtyListQuery,
  UpdateSpecialtyInput
} from "./specialties.schemas";

const duplicateMessage = "Une spécialité porte déjà ce nom.";
const usedMessage = "Cette spécialité est encore utilisée.";

export function listSpecialties(query: SpecialtyListQuery) {
  return prisma.specialty.findMany({
    where: query.search
      ? { name: { contains: query.search, mode: "insensitive" } }
      : undefined,
    orderBy: { name: "asc" }
  });
}

export async function getSpecialty(id: string) {
  const specialty = await prisma.specialty.findUnique({ where: { id } });
  if (!specialty) {
    throw new AppError(404, "Spécialité introuvable.");
  }
  return specialty;
}

export async function createSpecialty(input: CreateSpecialtyInput) {
  try {
    return await prisma.specialty.create({ data: input });
  } catch (error) {
    rethrowReferenceDataError(error, duplicateMessage, usedMessage);
  }
}

export async function updateSpecialty(id: string, input: UpdateSpecialtyInput) {
  try {
    return await prisma.specialty.update({ where: { id }, data: input });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw new AppError(404, "Spécialité introuvable.");
    }
    rethrowReferenceDataError(error, duplicateMessage, usedMessage);
  }
}

export async function deleteSpecialty(id: string): Promise<void> {
  await prisma.$transaction(async (transaction) => {
    const specialty = await transaction.specialty.findUnique({ where: { id }, select: { id: true } });
    if (!specialty) {
      throw new AppError(404, "Spécialité introuvable.");
    }

    const [psychologistLinks, concernLinks] = await Promise.all([
      transaction.psychologistSpecialty.count({ where: { specialtyId: id } }),
      transaction.concernSpecialty.count({ where: { specialtyId: id } })
    ]);

    if (psychologistLinks + concernLinks > 0) {
      throw new AppError(409, usedMessage);
    }

    await transaction.specialty.delete({ where: { id } });
  });
}
