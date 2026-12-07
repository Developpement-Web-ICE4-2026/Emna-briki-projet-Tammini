import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import {
  ConcernListQuery,
  CreateConcernInput,
  ReplaceConcernSpecialtiesInput,
  UpdateConcernInput,
} from "./concerns.schemas";

const concernRelations = {
  category: true,
  specialties: { include: { specialty: true } },
} satisfies Prisma.ConcernInclude;

type ConcernWithRelations = Prisma.ConcernGetPayload<{
  include: typeof concernRelations;
}>;

function withLinkedSpecialties(concern: ConcernWithRelations) {
  return {
    ...concern,
    specialties: concern.specialties.map(({ specialty }) => specialty),
  };
}

export async function listConcerns(query: ConcernListQuery) {
  const concerns = await prisma.concern.findMany({
    where: {
      ...(query.search
        ? { name: { contains: query.search, mode: "insensitive" as const } }
        : {}),
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
    },
    include: concernRelations,
    orderBy: { name: "asc" },
  });

  return concerns.map(withLinkedSpecialties);
}

export async function getConcern(id: string) {
  const concern = await prisma.concern.findUnique({
    where: { id },
    include: concernRelations,
  });

  if (!concern) {
    throw new AppError(404, "Mot-clé introuvable.");
  }

  return withLinkedSpecialties(concern);
}

export async function createConcern(input: CreateConcernInput) {
  await ensureCategoryExists(input.categoryId);
  if (input.specialtyIds) {
    await ensureSpecialtiesExist(input.specialtyIds);
  }

  const concern = await prisma.concern.create({
    data: {
      name: input.name,
      categoryId: input.categoryId,
      specialties: {
        create: (input.specialtyIds ?? []).map((specialtyId) => ({
          specialty: { connect: { id: specialtyId } },
        })),
      },
    },
    include: concernRelations,
  });

  return withLinkedSpecialties(concern);
}

export async function updateConcern(id: string, input: UpdateConcernInput) {
  const existing = await prisma.concern.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    throw new AppError(404, "Mot-clé introuvable.");
  }

  if (input.categoryId) {
    await ensureCategoryExists(input.categoryId);
  }
  if (input.specialtyIds) {
    await ensureSpecialtiesExist(input.specialtyIds);
  }

  const concern = await prisma.$transaction(async (transaction) => {
    const existing = await transaction.concern.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      throw new AppError(404, "Mot-clé introuvable.");
    }

    if (input.specialtyIds) {
      await transaction.concernSpecialty.deleteMany({
        where: { concernId: id },
      });
      if (input.specialtyIds.length > 0) {
        await transaction.concernSpecialty.createMany({
          data: input.specialtyIds.map((specialtyId) => ({
            concernId: id,
            specialtyId,
          })),
        });
      }
    }

    return transaction.concern.update({
      where: { id },
      data: { name: input.name, categoryId: input.categoryId },
      include: concernRelations,
    });
  });

  return withLinkedSpecialties(concern);
}

export async function replaceConcernSpecialties(
  id: string,
  input: ReplaceConcernSpecialtiesInput,
) {
  const existing = await prisma.concern.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    throw new AppError(404, "Mot-clé introuvable.");
  }

  await ensureSpecialtiesExist(input.specialtyIds);

  const concern = await prisma.$transaction(async (transaction) => {
    const existing = await transaction.concern.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      throw new AppError(404, "Mot-clé introuvable.");
    }

    await transaction.concernSpecialty.deleteMany({ where: { concernId: id } });
    if (input.specialtyIds.length > 0) {
      await transaction.concernSpecialty.createMany({
        data: input.specialtyIds.map((specialtyId) => ({
          concernId: id,
          specialtyId,
        })),
      });
    }

    return transaction.concern.findUniqueOrThrow({
      where: { id },
      include: concernRelations,
    });
  });

  return withLinkedSpecialties(concern);
}

export async function deleteConcern(id: string): Promise<void> {
  const concern = await prisma.concern.findUnique({
    where: { id },
    select: {
      id: true,
      _count: {
        select: { specialties: true, psychologists: true, preferences: true },
      },
    },
  });

  if (!concern) {
    throw new AppError(404, "Mot-clé introuvable.");
  }

  if (
    concern._count.specialties > 0 ||
    concern._count.psychologists > 0 ||
    concern._count.preferences > 0
  ) {
    throw new AppError(
      409,
      "Ce mot-clé est encore utilisé et ne peut pas être supprimé.",
    );
  }

  await prisma.concern.delete({ where: { id } });
}

async function ensureCategoryExists(categoryId: string): Promise<void> {
  const category = await prisma.concernCategory.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });

  if (!category) {
    throw new AppError(400, "La catégorie indiquée est introuvable.");
  }
}

async function ensureSpecialtiesExist(specialtyIds: string[]): Promise<void> {
  if (specialtyIds.length === 0) {
    return;
  }

  const specialties = await prisma.specialty.findMany({
    where: { id: { in: specialtyIds } },
    select: { id: true },
  });

  if (specialties.length !== specialtyIds.length) {
    throw new AppError(
      400,
      "Une ou plusieurs spécialités indiquées sont introuvables.",
    );
  }
}
