import assert from "node:assert/strict";
import {
  AccountStatus,
  Role,
  VerificationStatus,
} from "@prisma/client";
import { describe, it } from "node:test";
import { createFavoriteSchema, favoriteParamsSchema } from "../src/modules/favorites/favorites.schemas";
import {
  assertFavoriteDoesNotExist,
  assertFavoriteTargetEligible,
  assertFavoriteWasRemoved,
} from "../src/modules/favorites/favorites.rules";
import { AppError } from "../src/utils/app-error";

const psychologistId = "clx8k2j0a0000abcd1234efgh";

describe("favorite validation and rules", () => {
  it("accepts only CUID psychologist ids in request bodies and params", () => {
    assert.equal(createFavoriteSchema.safeParse({ psychologistId }).success, true);
    assert.equal(favoriteParamsSchema.safeParse({ psychologistId }).success, true);
    assert.equal(createFavoriteSchema.safeParse({ psychologistId: "invalid" }).success, false);
    assert.equal(favoriteParamsSchema.safeParse({ psychologistId: "invalid" }).success, false);
  });

  it("allows only verified psychologists with active psychologist accounts", () => {
    assert.doesNotThrow(() =>
      assertFavoriteTargetEligible({
        verificationStatus: VerificationStatus.VERIFIE,
        accountStatus: AccountStatus.ACTIVE,
        role: Role.PSYCHOLOGIST,
      }),
    );
    assert.throws(
      () =>
        assertFavoriteTargetEligible({
          verificationStatus: VerificationStatus.EN_ATTENTE,
          accountStatus: AccountStatus.ACTIVE,
          role: Role.PSYCHOLOGIST,
        }),
      (error: unknown) => error instanceof AppError && error.statusCode === 404,
    );
    assert.throws(
      () =>
        assertFavoriteTargetEligible({
          verificationStatus: VerificationStatus.VERIFIE,
          accountStatus: AccountStatus.SUSPENDED,
          role: Role.PSYCHOLOGIST,
        }),
      (error: unknown) => error instanceof AppError && error.statusCode === 404,
    );
  });

  it("reports duplicates as conflicts and missing removals as not found", () => {
    assert.throws(
      () => assertFavoriteDoesNotExist(true),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );
    assert.throws(
      () => assertFavoriteWasRemoved(0),
      (error: unknown) => error instanceof AppError && error.statusCode === 404,
    );
  });
});
