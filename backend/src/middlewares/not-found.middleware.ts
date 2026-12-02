import { RequestHandler } from "express";

export const notFoundMiddleware: RequestHandler = (_req, res) => {
  res.status(404).json({
    message: "Route not found.",
    status: 404
  });
};
