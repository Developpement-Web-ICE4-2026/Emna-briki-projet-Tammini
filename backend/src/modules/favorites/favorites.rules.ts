import { AccountStatus, Role, VerificationStatus } from "@prisma/client";
import { AppError } from "../../utils/app-error";

export interface FavoriteTarget {
  verificationStatus: VerificationStatus;
  accountStatus: AccountStatus;
  role: Role;
}

export function assertFavoriteTargetEligible(
  target: FavoriteTarget | null,
): asserts target is FavoriteTarget {
  if (
    !target ||
    target.verificationStatus !== VerificationStatus.VERIFIE ||
    target.accountStatus !== AccountStatus.ACTIVE ||
    target.role !== Role.PSYCHOLOGIST
  ) {
    throw new AppError(404, "Profil psychologue introuvable.");
  }
}

export function assertFavoriteDoesNotExist(exists: boolean): void {
  if (exists) {
    throw new AppError(409, "Ce psychologue figure déjà dans vos favoris.");
  }
}

export function assertFavoriteWasRemoved(count: number): void {
  if (count === 0) {
    throw new AppError(404, "Ce psychologue ne figure pas dans vos favoris.");
  }
}
