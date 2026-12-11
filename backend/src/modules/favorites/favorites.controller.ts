import { RequestHandler } from "express";
import { AppError } from "../../utils/app-error";
import {
  createFavoriteSchema,
} from "./favorites.schemas";
import * as service from "./favorites.service";

export const list: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    res.json(await service.listFavorites(req.user.id));
  } catch (error) {
    next(error);
  }
};

export const add: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    const input = createFavoriteSchema.parse(req.body);
    res.status(201).json(await service.addFavorite(req.user.id, input));
  } catch (error) {
    next(error);
  }
};

export const remove: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    res.json(
      await service.removeFavorite(req.user.id, req.params.psychologistId),
    );
  } catch (error) {
    next(error);
  }
};
