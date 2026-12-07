import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "./concern-categories.schemas";

export function listCategories(search?: string) {
  return prisma.concernCategory.findMany({
    where: search
      ? { name: { contains: search, mode: "insensitive" } }
      : undefined,
    orderBy: { name: "asc" },
  });
}

export async function getCategory(id: string) {
  const category = await prisma.concernCategory.findUnique({
    where: { id },
    include: { concerns: { orderBy: { name: "asc" } } },
  });

  if (!category) {
    throw new AppError(404, "Catégorie introuvable.");
  }

  return category;
}

export function createCategory(input: CreateCategoryInput) {
  return prisma.concernCategory.create({ data: input });
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
  await getCategoryForUpdate(id);
  return prisma.concernCategory.update({ where: { id }, data: input });
}

async function getCategoryForUpdate(id: string): Promise<void> {
  const category = await prisma.concernCategory.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!category) {
    throw new AppError(404, "Catégorie introuvable.");
  }
}

export async function deleteCategory(id: string): Promise<void> {
  const category = await prisma.concernCategory.findUnique({
    where: { id },
    select: { id: true, _count: { select: { concerns: true } } },
  });

  if (!category) {
    throw new AppError(404, "Catégorie introuvable.");
  }

  if (category._count.concerns > 0) {
    throw new AppError(409, "Cette catégorie contient encore des mots-clés.");
  }

  await prisma.concernCategory.delete({ where: { id } });
}
