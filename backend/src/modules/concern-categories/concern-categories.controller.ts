import { RequestHandler } from "express";
import * as concernCategoriesService from "./concern-categories.service";
import {
  concernCategoryListQuerySchema,
  createConcernCategorySchema,
  updateConcernCategorySchema
} from "./concern-categories.schemas";

export const list: RequestHandler = async (req, res, next) => {
  try {
    res.json(
      await concernCategoriesService.listConcernCategories(
        concernCategoryListQuerySchema.parse(req.query)
      )
    );
  } catch (error) {
    next(error);
  }
};

export const getById: RequestHandler = async (req, res, next) => {
  try {
    res.json(await concernCategoriesService.getConcernCategory(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const create: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(
      await concernCategoriesService.createConcernCategory(
        createConcernCategorySchema.parse(req.body)
      )
    );
  } catch (error) {
    next(error);
  }
};

export const update: RequestHandler = async (req, res, next) => {
  try {
    res.json(
      await concernCategoriesService.updateConcernCategory(
        req.params.id,
        updateConcernCategorySchema.parse(req.body)
      )
    );
  } catch (error) {
    next(error);
  }
};

export const remove: RequestHandler = async (req, res, next) => {
  try {
    await concernCategoriesService.deleteConcernCategory(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
