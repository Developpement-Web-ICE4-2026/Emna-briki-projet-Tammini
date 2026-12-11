import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  matchingAnswersSchema,
  matchingPreferencesInputSchema,
} from "../src/modules/matching/matching.schemas";

const concernId = "clx8k2j0a0000abcd1234efgh";
const validPreferences = {
  age: 28,
  concernIds: [concernId],
  preferredLanguage: "FR",
  city: "Tunis",
  budgetMin: 50,
  budgetMax: 80,
  selectedAvailability: ["MORNING"],
};

describe("matching request validation", () => {
  it("accepts valid preferences with age or date of birth", () => {
    assert.equal(matchingPreferencesInputSchema.safeParse(validPreferences).success, true);
    const { age: _age, ...dateOfBirthPreferences } = validPreferences;
    assert.equal(
      matchingPreferencesInputSchema.safeParse({
        ...dateOfBirthPreferences,
        dateOfBirth: "1998-06-15",
      }).success,
      true,
    );
  });

  it("uses saved preferences for an omitted or empty questionnaire body", () => {
    assert.equal(matchingAnswersSchema.safeParse(undefined).success, true);
    assert.equal(matchingAnswersSchema.safeParse({}).success, true);
  });

  it("requires exactly one age representation", () => {
    assert.equal(
      matchingPreferencesInputSchema.safeParse({
        ...validPreferences,
        dateOfBirth: "1998-06-15",
      }).success,
      false,
    );
    const { age: _age, ...withoutAge } = validPreferences;
    assert.equal(matchingPreferencesInputSchema.safeParse(withoutAge).success, false);
  });

  it("rejects malformed or repeated concern and availability IDs", () => {
    assert.equal(
      matchingPreferencesInputSchema.safeParse({
        ...validPreferences,
        concernIds: ["not-a-cuid"],
      }).success,
      false,
    );
    assert.equal(
      matchingPreferencesInputSchema.safeParse({
        ...validPreferences,
        concernIds: [concernId, concernId],
      }).success,
      false,
    );
    assert.equal(
      matchingPreferencesInputSchema.safeParse({
        ...validPreferences,
        selectedAvailability: ["MORNING", "MORNING"],
      }).success,
      false,
    );
  });

  it("rejects reversed budgets and missing budget bounds", () => {
    assert.equal(
      matchingPreferencesInputSchema.safeParse({
        ...validPreferences,
        budgetMin: 90,
        budgetMax: 80,
      }).success,
      false,
    );
    assert.equal(
      matchingPreferencesInputSchema.safeParse({
        ...validPreferences,
        budgetMin: null,
        budgetMax: null,
      }).success,
      false,
    );
  });
});
