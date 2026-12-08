import { RequestHandler } from "express";
import * as referenceDataService from "./reference-data.service";
import {
  concernListQuerySchema,
  referenceSearchQuerySchema
} from "./reference-data.schemas";

export const listSpecialties: RequestHandler = async (req, res, next) => {
  try {
    const query = referenceSearchQuerySchema.parse(req.query);
    res.json(await referenceDataService.listSpecialties(query));
  } catch (error) {
    next(error);
  }
};

export const listConcerns: RequestHandler = async (req, res, next) => {
  try {
    const query = concernListQuerySchema.parse(req.query);
    res.json(await referenceDataService.listConcerns(query));
  } catch (error) {
    next(error);
  }
};

export const listAgeGroups: RequestHandler = async (req, res, next) => {
  try {
    const query = referenceSearchQuerySchema.parse(req.query);
    res.json(await referenceDataService.listAgeGroups(query));
  } catch (error) {
    next(error);
  }
};
