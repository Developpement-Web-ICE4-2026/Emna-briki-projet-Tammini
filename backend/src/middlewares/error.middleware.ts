import { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { AppError } from "../utils/app-error";

export const errorMiddleware: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  _next,
) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      message: "Validation failed.",
      status: 400,
      errors: error.flatten().fieldErrors,
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const target = error.meta?.target;
      const isEmailConflict =
        Array.isArray(target) && target.some((field) => field === "email");
      res.status(409).json({
        message: isEmailConflict
          ? "Cette adresse e-mail est déjà utilisée."
          : "Une entrée avec cette valeur existe déjà.",
        status: 409,
      });
      return;
    }

    if (error.code === "P2003") {
      res.status(409).json({
        message:
          "Cette ressource est encore utilisée et ne peut pas être supprimée.",
        status: 409,
      });
      return;
    }

    if (error.code === "P2025") {
      res.status(404).json({ message: "Ressource introuvable.", status: 404 });
      return;
    }
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      ...error.details,
      message: error.message,
      status: error.statusCode,
    });
    return;
  }

  const errorStatus =
    typeof error === "object" && error !== null && "status" in error
      ? error.status
      : undefined;
  if (
    typeof errorStatus === "number" &&
    errorStatus >= 400 &&
    errorStatus <= 599
  ) {
    res.status(errorStatus).json({
      message: error instanceof Error ? error.message : "Request failed.",
      status: errorStatus,
    });
    return;
  }

  console.error(error);
  res.status(500).json({ message: "Internal server error.", status: 500 });
};
