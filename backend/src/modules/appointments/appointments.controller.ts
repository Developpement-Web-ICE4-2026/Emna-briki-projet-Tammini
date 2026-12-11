import { RequestHandler } from "express";
import { AppError } from "../../utils/app-error";
import * as service from "./appointments.service";
import {
  appointmentListQuerySchema,
  createAppointmentSchema,
  updateAppointmentStatusSchema,
} from "./appointments.schemas";

export const create: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    const input = createAppointmentSchema.parse(req.body);
    res.status(201).json(await service.bookAppointment(req.user.id, input));
  } catch (error) {
    next(error);
  }
};

export const list: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    const query = appointmentListQuerySchema.parse(req.query);
    res.json(await service.listAppointments(req.user.id, req.user.role, query));
  } catch (error) {
    next(error);
  }
};

export const getById: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    res.json(await service.getAppointment(req.params.id, req.user.id, req.user.role));
  } catch (error) {
    next(error);
  }
};

export const updateStatus: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) throw new AppError(401, "Authentification requise.");
    const input = updateAppointmentStatusSchema.parse(req.body);
    res.json(
      await service.updateAppointmentStatus(
        req.params.id,
        req.user.id,
        req.user.role,
        input.status,
      ),
    );
  } catch (error) {
    next(error);
  }
};
