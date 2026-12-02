import { ErrorRequestHandler } from "express";

export const errorMiddleware: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  const errorStatus =
    typeof error === "object" && error !== null && "status" in error
      ? error.status
      : undefined;
  const status =
    typeof errorStatus === "number" && errorStatus >= 400 && errorStatus <= 599
      ? errorStatus
      : 500;
  const message = error instanceof Error ? error.message : "Internal server error.";

  res.status(status).json({
    message: message || "Internal server error.",
    status
  });
};
