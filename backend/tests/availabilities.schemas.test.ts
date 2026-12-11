import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createAvailabilitySchema,
  myAvailabilityQuerySchema,
  publicAvailabilityQuerySchema,
  updateAvailabilitySchema,
} from "../src/modules/availabilities/availabilities.schemas";
import { slotsOverlap } from "../src/modules/availabilities/availabilities.service";

const psychologistId = "clx8k2j0a0000abcd1234efgh";

describe("availability validation and overlap rules", () => {
  it("accepts valid date and 24-hour time values", () => {
    assert.equal(
      createAvailabilitySchema.safeParse({
        date: "2026-12-18",
        startTime: "09:00",
        endTime: "10:00",
      }).success,
      true,
    );
    assert.equal(
      createAvailabilitySchema.safeParse({
        date: "2026-02-31",
        startTime: "09:00",
        endTime: "10:00",
      }).success,
      false,
    );
    assert.equal(
      createAvailabilitySchema.safeParse({
        date: "2026-12-18",
        startTime: "24:00",
        endTime: "25:00",
      }).success,
      false,
    );
  });

  it("requires a positive time range and a non-empty update", () => {
    assert.equal(
      createAvailabilitySchema.safeParse({
        date: "2026-12-18",
        startTime: "10:00",
        endTime: "09:00",
      }).success,
      false,
    );
    assert.equal(updateAvailabilitySchema.safeParse({}).success, false);
    assert.equal(updateAvailabilitySchema.safeParse({ endTime: "11:30" }).success, true);
  });

  it("validates public and psychologist list filters", () => {
    assert.equal(
      publicAvailabilityQuerySchema.safeParse({ psychologistId, from: "2026-12-12" }).success,
      true,
    );
    assert.equal(
      publicAvailabilityQuerySchema.safeParse({ psychologistId: "invalid" }).success,
      false,
    );
    assert.equal(
      publicAvailabilityQuerySchema.safeParse({
        from: "2026-12-20",
        to: "2026-12-19",
      }).success,
      false,
    );
    assert.equal(
      myAvailabilityQuerySchema.safeParse({ status: "BOOKED" }).success,
      true,
    );
  });

  it("treats touching slot boundaries as non-overlapping", () => {
    assert.equal(slotsOverlap("09:30", "10:30", "09:00", "10:00"), true);
    assert.equal(slotsOverlap("10:00", "11:00", "09:00", "10:00"), false);
    assert.equal(slotsOverlap("08:00", "09:00", "09:00", "10:00"), false);
  });
});
