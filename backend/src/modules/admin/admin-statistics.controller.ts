import { RequestHandler } from "express";
import * as service from "./admin-statistics.service";

export const getStatistics: RequestHandler = async (_req, res, next) => {
  try {
    res.json(await service.getAdminStatistics());
  } catch (error) {
    next(error);
  }
};
