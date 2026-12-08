import { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { AppError } from "../utils/app-error";

export const errorMiddleware: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      message: "Validation failed.",
      status: 400,
      errors: error.flatten().fieldErrors
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    res.status(409).json({ message: "Email déjà utilisé", status: 409 });
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      ...error.details,
      message: error.message,
      status: error.statusCode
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
      status: errorStatus
    });
    return;
  }

  console.error(error);
  res.status(500).json({ message: "Internal server error.", status: 500 });
};
