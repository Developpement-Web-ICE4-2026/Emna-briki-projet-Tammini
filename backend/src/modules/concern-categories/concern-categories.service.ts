import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import { rethrowReferenceDataError } from "../../utils/reference-data-errors";
import {
  ConcernCategoryListQuery,
  CreateConcernCategoryInput,
  UpdateConcernCategoryInput
} from "./concern-categories.schemas";

const duplicateMessage = "Une catégorie porte déjà ce nom.";
const usedMessage = "Cette catégorie contient encore des mots-clés.";

export function listConcernCategories(query: ConcernCategoryListQuery) {
  return prisma.concernCategory.findMany({
    where: query.search
      ? { name: { contains: query.search, mode: "insensitive" } }
      : undefined,
    orderBy: { name: "asc" }
  });
}

export async function getConcernCategory(id: string) {
  const category = await prisma.concernCategory.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      concerns: {
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          categoryId: true,
          specialties: {
            select: {
              specialty: { select: { id: true, name: true, description: true } }
            }
          }
        }
      }
    }
  });

  if (!category) {
    throw new AppError(404, "Catégorie introuvable.");
  }

  return {
    ...category,
    concerns: category.concerns.map((concern) => ({
      ...concern,
      specialties: concern.specialties.map(({ specialty }) => specialty)
    }))
  };
}

export async function createConcernCategory(input: CreateConcernCategoryInput) {
  try {
    return await prisma.concernCategory.create({ data: input });
  } catch (error) {
    rethrowReferenceDataError(error, duplicateMessage, usedMessage);
  }
}

export async function updateConcernCategory(id: string, input: UpdateConcernCategoryInput) {
  try {
    return await prisma.concernCategory.update({ where: { id }, data: input });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      throw new AppError(404, "Catégorie introuvable.");
    }
    rethrowReferenceDataError(error, duplicateMessage, usedMessage);
  }
}

export async function deleteConcernCategory(id: string): Promise<void> {
  await prisma.$transaction(async (transaction) => {
    const category = await transaction.concernCategory.findUnique({
      where: { id },
      select: { id: true }
    });
    if (!category) {
      throw new AppError(404, "Catégorie introuvable.");
    }

    const concernCount = await transaction.concern.count({ where: { categoryId: id } });
    if (concernCount > 0) {
      throw new AppError(409, usedMessage);
    }

    await transaction.concernCategory.delete({ where: { id } });
  });
}
