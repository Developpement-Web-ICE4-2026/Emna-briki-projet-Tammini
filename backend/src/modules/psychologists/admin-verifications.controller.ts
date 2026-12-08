import { RequestHandler } from "express";
import { AppError } from "../../utils/app-error";
import * as verificationsService from "./admin-verifications.service";
import {
  verificationDecisionSchema,
  verificationListQuerySchema
} from "./admin-verifications.schemas";

export const list: RequestHandler = async (req, res, next) => {
  try {
    const query = verificationListQuerySchema.parse(req.query);
    res.json(await verificationsService.listVerifications(query.status));
  } catch (error) {
    next(error);
  }
};

export const get: RequestHandler = async (req, res, next) => {
  try {
    res.json(await verificationsService.getVerificationProfile(req.params.id));
  } catch (error) {
    next(error);
  }
};

export const decide: RequestHandler = async (req, res, next) => {
  try {
    const input = verificationDecisionSchema.parse(req.body);
    res.json(await verificationsService.decideVerification(req.params.id, input));
  } catch (error) {
    next(error);
  }
};
