import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { idParamsSchema } from "../src/modules/common.schemas";
import {
  createAgeGroupSchema,
  updateAgeGroupSchema,
} from "../src/modules/age-groups/age-groups.schemas";
import { createConcernSchema } from "../src/modules/concerns/concerns.schemas";
import {
  createSpecialtySchema,
  updateSpecialtySchema,
} from "../src/modules/specialties/specialties.schemas";

const cuid = "clx8k2j0a0000abcd1234efgh";

describe("reference data validation", () => {
  it("accepts CUIDs and rejects malformed resource IDs", () => {
    assert.equal(idParamsSchema.safeParse({ id: cuid }).success, true);
    assert.equal(idParamsSchema.safeParse({ id: "123" }).success, false);
  });

  it("enforces specialty name and description limits", () => {
    assert.equal(
      createSpecialtySchema.safeParse({ name: "TCC" }).success,
      true,
    );
    assert.equal(createSpecialtySchema.safeParse({ name: " " }).success, false);
    assert.equal(
      createSpecialtySchema.safeParse({
        name: "TCC",
        description: "x".repeat(501),
      }).success,
      false,
    );
    assert.equal(updateSpecialtySchema.safeParse({}).success, false);
  });

  it("requires a valid category and unique CUID specialty links for concerns", () => {
    assert.equal(
      createConcernSchema.safeParse({
        name: "Stress",
        categoryId: cuid,
        specialtyIds: [cuid],
      }).success,
      true,
    );
    assert.equal(
      createConcernSchema.safeParse({ name: "Stress", categoryId: "123" })
        .success,
      false,
    );
    assert.equal(
      createConcernSchema.safeParse({
        name: "Stress",
        categoryId: cuid,
        specialtyIds: [cuid, cuid],
      }).success,
      false,
    );
  });

  it("rejects age bounds outside 0-120 and reversed ranges", () => {
    assert.equal(
      createAgeGroupSchema.safeParse({
        name: "Adultes",
        minAge: 18,
        maxAge: 64,
      }).success,
      true,
    );
    assert.equal(
      createAgeGroupSchema.safeParse({
        name: "Adultes",
        minAge: 65,
        maxAge: 64,
      }).success,
      false,
    );
    assert.equal(
      createAgeGroupSchema.safeParse({
        name: "Adultes",
        minAge: 0,
        maxAge: 121,
      }).success,
      false,
    );
    assert.equal(
      updateAgeGroupSchema.safeParse({ minAge: 30, maxAge: 20 }).success,
      false,
    );
  });
});
