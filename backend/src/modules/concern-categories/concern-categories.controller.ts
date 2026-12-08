import { RequestHandler } from "express";
import * as categoriesService from "./concern-categories.service";
import { categoryListQuerySchema } from "./concern-categories.schemas";

export const list: RequestHandler = async (req, res, next) => {
  try {
    const { search } = categoryListQuerySchema.parse(req.query);
    res.json(await categoriesService.listCategories(search));
  } catch (error) {
    next(error);
  }
};

export const getById: RequestHandler = async (req, res, next) => {
  try {
    res.json(await categoriesService.getCategory(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const create: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(await categoriesService.createCategory(req.body));
  } catch (error) {
    next(error);
  }
};

export const update: RequestHandler = async (req, res, next) => {
  try {
    res.json(await categoriesService.updateCategory(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
};

export const remove: RequestHandler = async (req, res, next) => {
  try {
    await categoriesService.deleteCategory(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
