import { RequestHandler } from "express";
import { AppError } from "../../utils/app-error";
import * as service from "./matching.service";
import {
  matchingAnswersSchema,
  matchingPreferencesInputSchema,
} from "./matching.schemas";

export const getPreferences: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    res.json(await service.getSavedPreferences(req.user.id));
  } catch (error) {
    next(error);
  }
};

export const savePreferences: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    const input = matchingPreferencesInputSchema.parse(req.body);
    res.json(await service.savePreferences(req.user.id, input));
  } catch (error) {
    next(error);
  }
};

export const match: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    const answers = matchingAnswersSchema.parse(req.body);
    res.json(await service.findMatchingPsychologists(req.user.id, answers));
  } catch (error) {
    next(error);
  }
};
