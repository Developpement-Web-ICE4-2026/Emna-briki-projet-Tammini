import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { ConcernListQuery, ReferenceSearchQuery } from "./reference-data.schemas";

export function listSpecialties(query: ReferenceSearchQuery) {
  return prisma.specialty.findMany({
    where: query.search
      ? { name: { contains: query.search, mode: "insensitive" } }
      : undefined,
    orderBy: { name: "asc" },
    select: { id: true, name: true, description: true }
  });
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
    select: {
      id: true,
      name: true,
      categoryId: true,
      category: { select: { id: true, name: true } },
      specialties: {
        select: {
          specialty: { select: { id: true, name: true, description: true } }
        }
      }
    }
  });

  return concerns.map((concern) => ({
    ...concern,
    specialties: concern.specialties.map(({ specialty }) => specialty)
  }));
}

export function listAgeGroups(query: ReferenceSearchQuery) {
  return prisma.ageGroup.findMany({
    where: query.search
      ? { name: { contains: query.search, mode: "insensitive" } }
      : undefined,
    orderBy: { name: "asc" },
    select: { id: true, name: true, minAge: true, maxAge: true }
  });
}
