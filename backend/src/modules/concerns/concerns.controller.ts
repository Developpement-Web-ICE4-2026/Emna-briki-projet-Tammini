import { RequestHandler } from "express";
import * as concernsService from "./concerns.service";
import {
  concernListQuerySchema,
  createConcernSchema,
  replaceConcernSpecialtiesSchema,
  updateConcernSchema
} from "./concerns.schemas";

export const list: RequestHandler = async (req, res, next) => {
  try {
    res.json(await concernsService.listConcerns(concernListQuerySchema.parse(req.query)));
  } catch (error) {
    next(error);
  }
};

export const getById: RequestHandler = async (req, res, next) => {
  try {
    res.json(await concernsService.getConcern(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const create: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(
      await concernsService.createConcern(createConcernSchema.parse(req.body))
    );
  } catch (error) {
    next(error);
  }
};

export const update: RequestHandler = async (req, res, next) => {
  try {
    res.json(
      await concernsService.updateConcern(
        req.params.id,
        updateConcernSchema.parse(req.body)
      )
    );
  } catch (error) {
    next(error);
  }
};

export const replaceSpecialties: RequestHandler = async (req, res, next) => {
  try {
    res.json(
      await concernsService.replaceConcernSpecialties(
        req.params.id,
        replaceConcernSpecialtiesSchema.parse(req.body)
      )
    );
  } catch (error) {
    next(error);
  }
};

export const remove: RequestHandler = async (req, res, next) => {
  try {
    await concernsService.deleteConcern(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
