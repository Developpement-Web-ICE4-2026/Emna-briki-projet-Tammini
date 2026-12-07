import { AccountStatus, Role, User, VerificationStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import { ChangePasswordInput, LoginInput, RegisterInput } from "./auth.schemas";

export function toPublicUser(user: User) {
  const { passwordHash, ...publicUser } = user;
  return publicUser;
}

export async function registerPatient(input: RegisterInput) {
  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await prisma.user.create({
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      passwordHash,
      role: Role.PATIENT,
      dateOfBirth: input.dateOfBirth ? new Date(`${input.dateOfBirth}T00:00:00.000Z`) : null,
      phone: input.phone || null,
      city: input.city || null
    }
  });

  return toPublicUser(user);
}

export async function registerPsychologist(input: RegisterInput) {
  const passwordHash = await bcrypt.hash(input.password, 10);
  // Create both records together so registration cannot leave a partial account.
  const user = await prisma.$transaction(async (transaction) => {
    const createdUser = await transaction.user.create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        passwordHash,
        role: Role.PSYCHOLOGIST,
        dateOfBirth: input.dateOfBirth ? new Date(`${input.dateOfBirth}T00:00:00.000Z`) : null,
        phone: input.phone || null,
        city: input.city || null
      }
    });

    await transaction.psychologistProfile.create({
      data: {
        userId: createdUser.id,
        verificationStatus: VerificationStatus.A_COMPLETER
      }
    });

    return createdUser;
  });

  return toPublicUser(user);
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError(401, "Identifiants invalides");
  }

  if (user.status === AccountStatus.SUSPENDED) {
    throw new AppError(403, "Compte suspendu.");
  }

  const token = jwt.sign(
    { sub: user.id, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"] }
  );

  return { token, user: toPublicUser(user) };
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new AppError(401, "Utilisateur invalide.");
  }

  return toPublicUser(user);
}

export async function changePassword(userId: string, input: ChangePasswordInput) {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user || !(await bcrypt.compare(input.currentPassword, user.passwordHash))) {
    throw new AppError(401, "Mot de passe actuel invalide.");
  }

  const passwordHash = await bcrypt.hash(input.newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash }
  });
}
