import assert from "node:assert/strict";
import { AppointmentStatus } from "@prisma/client";
import { describe, it } from "node:test";
import {
  createReviewSchema,
  reviewListQuerySchema,
  reviewParamsSchema,
} from "../src/modules/reviews/reviews.schemas";
import {
  assertReviewCanBeDeleted,
  assertOwnCompletedAppointment,
  assertReviewDoesNotExist,
} from "../src/modules/reviews/reviews.rules";
import { summarizeReviewGroups } from "../src/modules/reviews/reviews.rating";
import { AppError } from "../src/utils/app-error";

const appointmentId = "clx8k2j0a0000abcd1234efgh";

describe("review validation", () => {
  it("accepts ratings from one to five and trims the optional comment", () => {
    const result = createReviewSchema.safeParse({
      appointmentId,
      rating: 5,
      comment: "  Très bien.  ",
    });

    assert.equal(result.success, true);
    if (result.success) assert.equal(result.data.comment, "Très bien.");
  });

  it("rejects invalid appointment ids, ratings, and comments over 500 characters", () => {
    for (const rating of [0, 6]) {
      assert.equal(createReviewSchema.safeParse({ appointmentId, rating }).success, false);
    }
    assert.equal(createReviewSchema.safeParse({ appointmentId: "invalid", rating: 3 }).success, false);
    assert.equal(
      createReviewSchema.safeParse({ appointmentId, rating: 3, comment: "x".repeat(501) }).success,
      false,
    );
  });

  it("defaults pagination and caps page size at 30", () => {
    assert.deepEqual(reviewListQuerySchema.parse({}), { page: "1", limit: "10" });
    assert.equal(reviewListQuerySchema.safeParse({ limit: "31" }).success, false);
  });

  it("accepts only CUID review ids for deletion", () => {
    assert.equal(reviewParamsSchema.safeParse({ id: appointmentId }).success, true);
    assert.equal(reviewParamsSchema.safeParse({ id: "invalid" }).success, false);
  });
});

describe("review business rules", () => {
  it("requires the patient's own appointment to be completed", () => {
    assert.throws(
      () =>
        assertOwnCompletedAppointment(
          { patientId: "patient-1", status: AppointmentStatus.PENDING },
          "patient-1",
        ),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );
    assert.throws(
      () =>
        assertOwnCompletedAppointment(
          { patientId: "patient-2", status: AppointmentStatus.COMPLETED },
          "patient-1",
        ),
      (error: unknown) => error instanceof AppError && error.statusCode === 403,
    );
    assert.throws(
      () => assertReviewDoesNotExist(true),
      (error: unknown) => error instanceof AppError && error.statusCode === 409,
    );
  });

  it("excludes hidden reviews when calculating the average and count", () => {
    const summaries = summarizeReviewGroups(
      [
        { appointmentId: "appointment-1", isHidden: false, averageRating: 5, count: 1 },
        { appointmentId: "appointment-2", isHidden: false, averageRating: 4, count: 1 },
        { appointmentId: "appointment-3", isHidden: true, averageRating: 1, count: 1 },
      ],
      new Map([
        ["appointment-1", "psychologist-1"],
        ["appointment-2", "psychologist-1"],
        ["appointment-3", "psychologist-1"],
      ]),
    );

    assert.deepEqual(summaries.get("psychologist-1"), {
      averageRating: 4.5,
      reviewCount: 2,
    });
  });

  it("allows only the owner to delete a visible review", () => {
    assert.doesNotThrow(() =>
      assertReviewCanBeDeleted(
        { isHidden: false, appointment: { patientId: "patient-1" } },
        "patient-1",
      ),
    );
    assert.throws(
      () =>
        assertReviewCanBeDeleted(
          { isHidden: false, appointment: { patientId: "patient-2" } },
          "patient-1",
        ),
      (error: unknown) => error instanceof AppError && error.statusCode === 403,
    );
    assert.throws(
      () =>
        assertReviewCanBeDeleted(
          { isHidden: true, appointment: { patientId: "patient-1" } },
          "patient-1",
        ),
      (error: unknown) =>
        error instanceof AppError &&
        error.statusCode === 403 &&
        error.message.includes("masqué"),
    );
    assert.throws(
      () => assertReviewCanBeDeleted(null, "patient-1"),
      (error: unknown) => error instanceof AppError && error.statusCode === 404,
    );
  });
});
