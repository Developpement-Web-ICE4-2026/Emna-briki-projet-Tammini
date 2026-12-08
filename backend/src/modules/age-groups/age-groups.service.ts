import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import { CreateAgeGroupInput, UpdateAgeGroupInput } from "./age-groups.schemas";

export function listAgeGroups(search?: string) {
  return prisma.ageGroup.findMany({
    where: search
      ? { name: { contains: search, mode: "insensitive" } }
      : undefined,
    orderBy: { name: "asc" },
  });
}

export async function getAgeGroup(id: string) {
  const ageGroup = await prisma.ageGroup.findUnique({ where: { id } });
  if (!ageGroup) {
    throw new AppError(404, "Tranche d'âge introuvable.");
  }
  return ageGroup;
}

export function createAgeGroup(input: CreateAgeGroupInput) {
  return prisma.ageGroup.create({
    data: { ...input, maxAge: input.maxAge ?? null },
  });
}

export async function updateAgeGroup(id: string, input: UpdateAgeGroupInput) {
  const existing = await getAgeGroup(id);
  const minAge = input.minAge ?? existing.minAge;
  const maxAge = input.maxAge === undefined ? existing.maxAge : input.maxAge;

  if (maxAge !== null && minAge > maxAge) {
    throw new AppError(
      400,
      "L'âge minimum doit être inférieur ou égal à l'âge maximum.",
    );
  }

  return prisma.ageGroup.update({ where: { id }, data: input });
}

export async function deleteAgeGroup(id: string): Promise<void> {
  const ageGroup = await prisma.ageGroup.findUnique({
    where: { id },
    select: { id: true, _count: { select: { psychologists: true } } },
  });

  if (!ageGroup) {
    throw new AppError(404, "Tranche d'âge introuvable.");
  }

  if (ageGroup._count.psychologists > 0) {
    throw new AppError(
      409,
      "Cette tranche d'âge est encore associée à des psychologues.",
    );
  }

  await prisma.ageGroup.delete({ where: { id } });
}
