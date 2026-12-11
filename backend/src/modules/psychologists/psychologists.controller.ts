import { Role } from "@prisma/client";
import { RequestHandler } from "express";
import { AppError } from "../../utils/app-error";
import * as psychologistsService from "./psychologists.service";
import {
  psychologistListQuerySchema,
  updatePsychologistProfileSchema
} from "./psychologists.schemas";

export const listPublic: RequestHandler = async (req, res, next) => {
  try {
    const query = psychologistListQuerySchema.parse(req.query);
    res.json(await psychologistsService.listPublicPsychologists(query));
  } catch (error) {
    next(error);
  }
};

export const getPublic: RequestHandler = async (req, res, next) => {
  try {
    const patientId = req.user?.role === Role.PATIENT ? req.user.id : undefined;
    res.json(
      await psychologistsService.getPublicPsychologist(req.params.id, patientId)
    );
  } catch (error) {
    next(error);
  }
};

export const getMe: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError(401, "Authentification requise.");
    }
    res.json(await psychologistsService.getOwnPsychologistProfile(req.user.id));
  } catch (error) {
    next(error);
  }
};

export const updateMe: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError(401, "Authentification requise.");
    }
    const input = updatePsychologistProfileSchema.parse(req.body);
    res.json(await psychologistsService.updateOwnPsychologistProfile(req.user.id, input));
  } catch (error) {
    next(error);
  }
};

export const submitMe: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError(401, "Authentification requise.");
    }
    res.json(await psychologistsService.submitOwnPsychologistProfile(req.user.id));
  } catch (error) {
    next(error);
  }
};
