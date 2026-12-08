import { Role, VerificationStatus } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/app-error";
import {
  serializeFullProfile,
  psychologistProfileInclude
} from "./psychologists.service";
import { VerificationDecisionInput } from "./admin-verifications.schemas";

export async function listVerifications(status: VerificationStatus) {
  const profiles = await prisma.psychologistProfile.findMany({
    where: { verificationStatus: status, user: { role: Role.PSYCHOLOGIST } },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      city: true,
      diplomas: true,
      licenseNumber: true,
      verificationStatus: true,
      updatedAt: true,
      user: {
        select: { firstName: true, lastName: true, email: true }
      }
    }
  });

  return profiles.map(({ user, ...profile }) => ({
    ...profile,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email
  }));
}

export async function getVerificationProfile(id: string) {
  const profile = await prisma.psychologistProfile.findUnique({
    where: { id },
    include: psychologistProfileInclude
  });
  if (!profile) {
    throw new AppError(404, "Profil psychologue introuvable.");
  }
  return serializeFullProfile(profile);
}

export async function decideVerification(
  id: string,
  input: VerificationDecisionInput
) {
  const profile = await prisma.psychologistProfile.findUnique({
    where: { id },
    select: { id: true }
  });
  if (!profile) {
    throw new AppError(404, "Profil psychologue introuvable.");
  }

  const updated = await prisma.psychologistProfile.update({
    where: { id },
    data: {
      verificationStatus: input.status,
      verificationComment: input.comment || null
    },
    include: psychologistProfileInclude
  });
  return serializeFullProfile(updated);
}
