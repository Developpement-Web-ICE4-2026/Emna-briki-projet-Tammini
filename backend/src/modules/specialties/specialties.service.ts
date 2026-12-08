import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import {
  CreateSpecialtyInput,
  UpdateSpecialtyInput,
} from "./specialties.schemas";

export function listSpecialties(search?: string) {
  return prisma.specialty.findMany({
    where: search
      ? { name: { contains: search, mode: "insensitive" } }
      : undefined,
    orderBy: { name: "asc" },
  });
}

export async function getSpecialty(id: string) {
  const specialty = await prisma.specialty.findUnique({ where: { id } });
  if (!specialty) {
    throw new AppError(404, "Spécialité introuvable.");
  }
  return specialty;
}

export function createSpecialty(input: CreateSpecialtyInput) {
  return prisma.specialty.create({ data: input });
}

export async function updateSpecialty(id: string, input: UpdateSpecialtyInput) {
  await getSpecialty(id);
  return prisma.specialty.update({ where: { id }, data: input });
}

export async function deleteSpecialty(id: string): Promise<void> {
  const specialty = await prisma.specialty.findUnique({
    where: { id },
    select: {
      id: true,
      _count: { select: { psychologists: true, concerns: true } },
    },
  });

  if (!specialty) {
    throw new AppError(404, "Spécialité introuvable.");
  }

  if (specialty._count.psychologists > 0 || specialty._count.concerns > 0) {
    throw new AppError(
      409,
      "Cette spécialité est encore associée à des profils ou des mots-clés.",
    );
  }

  await prisma.specialty.delete({ where: { id } });
}
