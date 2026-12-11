import { RequestHandler } from "express";
import { AppError } from "../../utils/app-error";
import {
  createReviewSchema,
  reviewListQuerySchema,
} from "./reviews.schemas";
import * as service from "./reviews.service";

export const create: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    const input = createReviewSchema.parse(req.body);
    res.status(201).json(await service.createReview(req.user.id, input));
  } catch (error) {
    next(error);
  }
};

export const remove: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    await service.deleteReview(req.user.id, req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const listMine: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    res.json(await service.listMyReviews(req.user.id));
  } catch (error) {
    next(error);
  }
};

export const listReceived: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    const query = reviewListQuerySchema.parse(req.query);
    res.json(await service.listReceivedReviews(req.user.id, query));
  } catch (error) {
    next(error);
  }
};

export const listForPsychologist: RequestHandler = async (req, res, next) => {
  try {
    const query = reviewListQuerySchema.parse(req.query);
    res.json(await service.listPsychologistReviews(req.params.id, query));
  } catch (error) {
    next(error);
  }
};
