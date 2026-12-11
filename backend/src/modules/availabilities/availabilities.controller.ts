import { RequestHandler } from "express";
import { AppError } from "../../utils/app-error";
import * as service from "./availabilities.service";
import {
  createAvailabilitySchema,
  myAvailabilityQuerySchema,
  publicAvailabilityQuerySchema,
  updateAvailabilitySchema,
} from "./availabilities.schemas";

export const listPublic: RequestHandler = async (req, res, next) => {
  try {
    const query = publicAvailabilityQuerySchema.parse(req.query);
    res.json(await service.listPublicAvailabilities(query));
  } catch (error) {
    next(error);
  }
};

export const listMine: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    const query = myAvailabilityQuerySchema.parse(req.query);
    res.json(await service.listMyAvailabilities(req.user.id, query));
  } catch (error) {
    next(error);
  }
};

export const getById: RequestHandler = async (req, res, next) => {
  try {
    res.json(await service.getPublicAvailability(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const create: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    const input = createAvailabilitySchema.parse(req.body);
    res.status(201).json(await service.createAvailability(req.user.id, input));
  } catch (error) {
    next(error);
  }
};

export const update: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    const input = updateAvailabilitySchema.parse(req.body);
    res.json(await service.updateAvailability(req.user.id, req.params.id, input));
  } catch (error) {
    next(error);
  }
};

export const remove: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    await service.deleteAvailability(req.user.id, req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
