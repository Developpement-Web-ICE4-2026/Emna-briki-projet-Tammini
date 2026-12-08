import { Prisma } from "@prisma/client";
import { AppError } from "./app-error";

export function rethrowReferenceDataError(
  error: unknown,
  duplicateMessage: string,
  relationMessage: string
): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      throw new AppError(409, duplicateMessage);
    }

    if (error.code === "P2003" || error.code === "P2014") {
      throw new AppError(409, relationMessage);
    }
  }

  throw error;
}
