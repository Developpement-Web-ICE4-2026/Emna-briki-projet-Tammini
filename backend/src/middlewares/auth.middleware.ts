import { AccountStatus, Role } from "@prisma/client";
import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/app-error";

function isRole(value: unknown): value is Role {
  return Object.values(Role).some((role) => role === value);
}

export const authenticate: RequestHandler = async (req, _res, next) => {
  const authorization = req.header("Authorization");
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : "";

  if (!token) {
    next(new AppError(401, "Authentification requise."));
    return;
  }

  let payload: string | jwt.JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError(401, "Token invalide ou expiré."));
      return;
    }
    next(error);
    return;
  }

  if (
    typeof payload === "string" ||
    typeof payload.sub !== "string" ||
    !isRole(payload.role)
  ) {
    next(new AppError(401, "Token invalide."));
    return;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, role: true, status: true }
    });

    if (!user || user.role !== payload.role) {
      next(new AppError(401, "Utilisateur invalide."));
      return;
    }

    if (user.status === AccountStatus.SUSPENDED) {
      next(new AppError(403, "Compte suspendu."));
      return;
    }

    req.user = { id: user.id, role: user.role };
    next();
  } catch (error) {
    next(error);
  }
};

export const optionalAuthenticate: RequestHandler = (req, res, next) => {
  if (req.header("Authorization") === undefined) {
    next();
    return;
  }
  authenticate(req, res, next);
};

export function authorize(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      next(new AppError(401, "Authentification requise."));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError(403, "Accès interdit."));
      return;
    }

    next();
  };
}
