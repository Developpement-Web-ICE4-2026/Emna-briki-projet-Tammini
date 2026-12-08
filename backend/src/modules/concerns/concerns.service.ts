import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import { rethrowReferenceDataError } from "../../utils/reference-data-errors";
import {
  ConcernListQuery,
  CreateConcernInput,
  ReplaceConcernSpecialtiesInput,
  UpdateConcernInput
} from "./concerns.schemas";

const concernInclude = {
  category: { select: { id: true, name: true } },
  specialties: {
    select: {
      specialty: { select: { id: true, name: true, description: true } }
    }
  }
} satisfies Prisma.ConcernInclude;

type ConcernWithRelations = Prisma.ConcernGetPayload<{
  include: typeof concernInclude;
}>;

const usedMessage = "Ce mot-clé est encore utilisé.";

function serializeConcern(concern: ConcernWithRelations) {
  return {
    ...concern,
    specialties: concern.specialties.map(({ specialty }) => specialty)
  };
}

async function ensureCategoryExists(
  transaction: Prisma.TransactionClient,
  categoryId: string
): Promise<void> {
  const category = await transaction.concernCategory.findUnique({
    where: { id: categoryId },
    select: { id: true }
  });
  if (!category) {
    throw new AppError(404, "Catégorie introuvable.");
  }
}

async function ensureSpecialtiesExist(
  transaction: Prisma.TransactionClient,
  specialtyIds: string[]
): Promise<void> {
  if (specialtyIds.length === 0) {
    return;
  }

  const count = await transaction.specialty.count({
    where: { id: { in: specialtyIds } }
  });
  if (count !== specialtyIds.length) {
    throw new AppError(404, "Une ou plusieurs spécialités sont introuvables.");
  }
}

export async function listConcerns(query: ConcernListQuery) {
  const concerns = await prisma.concern.findMany({
    where: {
      ...(query.search
        ? { name: { contains: query.search, mode: Prisma.QueryMode.insensitive } }
        : {}),
      ...(query.categoryId ? { categoryId: query.categoryId } : {})
    },
    orderBy: { name: "asc" },
    include: concernInclude
  });

  return concerns.map(serializeConcern);
}

export async function getConcern(id: string) {
  const concern = await prisma.concern.findUnique({
    where: { id },
    include: concernInclude
  });
  if (!concern) {
    throw new AppError(404, "Mot-clé introuvable.");
  }
  return serializeConcern(concern);
}

export async function createConcern(input: CreateConcernInput) {
  try {
    return await prisma.$transaction(async (transaction) => {
      await ensureCategoryExists(transaction, input.categoryId);
      const specialtyIds = input.specialtyIds ?? [];
      await ensureSpecialtiesExist(transaction, specialtyIds);

      const concern = await transaction.concern.create({
        data: {
          name: input.name,
          categoryId: input.categoryId,
          specialties: {
            create: specialtyIds.map((specialtyId) => ({ specialtyId }))
          }
        },
        include: concernInclude
      });
      return serializeConcern(concern);
    });
  } catch (error) {
    rethrowReferenceDataError(
      error,
      "Un mot-clé de cette catégorie porte déjà ce nom.",
      usedMessage
    );
  }
}

export async function updateConcern(id: string, input: UpdateConcernInput) {
  try {
    return await prisma.$transaction(async (transaction) => {
      const existing = await transaction.concern.findUnique({
        where: { id },
        select: { id: true }
      });
      if (!existing) {
        throw new AppError(404, "Mot-clé introuvable.");
      }

      if (input.categoryId) {
        await ensureCategoryExists(transaction, input.categoryId);
      }
      if (input.specialtyIds) {
        await ensureSpecialtiesExist(transaction, input.specialtyIds);
        await transaction.concernSpecialty.deleteMany({ where: { concernId: id } });
        if (input.specialtyIds.length > 0) {
          await transaction.concernSpecialty.createMany({
            data: input.specialtyIds.map((specialtyId) => ({
              concernId: id,
              specialtyId
            }))
          });
        }
      }

      const concern = await transaction.concern.update({
        where: { id },
        data: { name: input.name, categoryId: input.categoryId },
        include: concernInclude
      });
      return serializeConcern(concern);
    });
  } catch (error) {
    rethrowReferenceDataError(
      error,
      "Un mot-clé de cette catégorie porte déjà ce nom.",
      usedMessage
    );
  }
}

export async function replaceConcernSpecialties(
  id: string,
  input: ReplaceConcernSpecialtiesInput
) {
  try {
    return await prisma.$transaction(async (transaction) => {
      const concern = await transaction.concern.findUnique({
        where: { id },
        select: { id: true }
      });
      if (!concern) {
        throw new AppError(404, "Mot-clé introuvable.");
      }

      await ensureSpecialtiesExist(transaction, input.specialtyIds);
      await transaction.concernSpecialty.deleteMany({ where: { concernId: id } });
      if (input.specialtyIds.length > 0) {
        await transaction.concernSpecialty.createMany({
          data: input.specialtyIds.map((specialtyId) => ({
            concernId: id,
            specialtyId
          }))
        });
      }

      const updated = await transaction.concern.findUniqueOrThrow({
        where: { id },
        include: concernInclude
      });
      return serializeConcern(updated);
    });
  } catch (error) {
    rethrowReferenceDataError(error, "Spécialité déjà associée.", usedMessage);
  }
}

export async function deleteConcern(id: string): Promise<void> {
  await prisma.$transaction(async (transaction) => {
    const concern = await transaction.concern.findUnique({
      where: { id },
      select: { id: true }
    });
    if (!concern) {
      throw new AppError(404, "Mot-clé introuvable.");
    }

    const [psychologistLinks, preferenceLinks] = await Promise.all([
      transaction.psychologistConcern.count({ where: { concernId: id } }),
      transaction.matchPreferenceConcern.count({ where: { concernId: id } })
    ]);
    if (psychologistLinks + preferenceLinks > 0) {
      throw new AppError(409, usedMessage);
    }

    await transaction.concern.delete({ where: { id } });
  });
}
