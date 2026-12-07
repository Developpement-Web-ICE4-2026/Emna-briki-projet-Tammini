import { RequestHandler } from "express";
import * as authService from "./auth.service";
import { AppError } from "../../utils/app-error";

export const registerPatient: RequestHandler = async (req, res, next) => {
  try {
    const user = await authService.registerPatient(req.body);
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

export const registerPsychologist: RequestHandler = async (req, res, next) => {
  try {
    const user = await authService.registerPsychologist(req.body);
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getMe: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(401, "Authentification requise.");
    }
    res.json(await authService.getCurrentUser(userId));
  } catch (error) {
    next(error);
  }
};

export const updatePassword: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      throw new AppError(401, "Authentification requise.");
    }
    await authService.changePassword(userId, req.body);
    res.json({ message: "Mot de passe modifié avec succès." });
  } catch (error) {
    next(error);
  }
};
