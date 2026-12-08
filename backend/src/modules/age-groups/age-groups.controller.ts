import { RequestHandler } from "express";
import * as ageGroupsService from "./age-groups.service";
import {
  ageGroupListQuerySchema,
  createAgeGroupSchema,
  updateAgeGroupSchema
} from "./age-groups.schemas";

export const list: RequestHandler = async (req, res, next) => {
  try {
    res.json(await ageGroupsService.listAgeGroups(ageGroupListQuerySchema.parse(req.query)));
  } catch (error) {
    next(error);
  }
};

export const getById: RequestHandler = async (req, res, next) => {
  try {
    res.json(await ageGroupsService.getAgeGroup(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const create: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(
      await ageGroupsService.createAgeGroup(createAgeGroupSchema.parse(req.body))
    );
  } catch (error) {
    next(error);
  }
};

export const update: RequestHandler = async (req, res, next) => {
  try {
    res.json(
      await ageGroupsService.updateAgeGroup(
        req.params.id,
        updateAgeGroupSchema.parse(req.body)
      )
    );
  } catch (error) {
    next(error);
  }
};

export const remove: RequestHandler = async (req, res, next) => {
  try {
    await ageGroupsService.deleteAgeGroup(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
