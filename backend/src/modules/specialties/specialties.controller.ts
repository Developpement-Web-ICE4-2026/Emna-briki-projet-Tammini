import { RequestHandler } from "express";
import * as specialtiesService from "./specialties.service";
import { specialtyListQuerySchema } from "./specialties.schemas";

export const list: RequestHandler = async (req, res, next) => {
  try {
    const { search } = specialtyListQuerySchema.parse(req.query);
    res.json(await specialtiesService.listSpecialties(search));
  } catch (error) {
    next(error);
  }
};

export const getById: RequestHandler = async (req, res, next) => {
  try {
    res.json(await specialtiesService.getSpecialty(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const create: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(await specialtiesService.createSpecialty(req.body));
  } catch (error) {
    next(error);
  }
};

export const update: RequestHandler = async (req, res, next) => {
  try {
    res.json(await specialtiesService.updateSpecialty(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
};

export const remove: RequestHandler = async (req, res, next) => {
  try {
    await specialtiesService.deleteSpecialty(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
