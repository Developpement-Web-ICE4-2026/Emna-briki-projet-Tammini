import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppointmentStatus, Role } from "@prisma/client";
import { canTransitionAppointment } from "../src/modules/appointments/appointments.transitions";

describe("appointment status transitions", () => {
  it("allows only the specified pending transitions by role", () => {
    assert.equal(
      canTransitionAppointment(
        AppointmentStatus.PENDING,
        AppointmentStatus.CONFIRMED,
        Role.PSYCHOLOGIST,
      ),
      true,
    );
    assert.equal(
      canTransitionAppointment(
        AppointmentStatus.PENDING,
        AppointmentStatus.CANCELLED,
        Role.PATIENT,
      ),
      true,
    );
    assert.equal(
      canTransitionAppointment(
        AppointmentStatus.PENDING,
        AppointmentStatus.CONFIRMED,
        Role.PATIENT,
      ),
      false,
    );
  });

  it("allows cancellation by either participant after confirmation", () => {
    assert.equal(
      canTransitionAppointment(
        AppointmentStatus.CONFIRMED,
        AppointmentStatus.CANCELLED,
        Role.PATIENT,
      ),
      true,
    );
    assert.equal(
      canTransitionAppointment(
        AppointmentStatus.CONFIRMED,
        AppointmentStatus.CANCELLED,
        Role.PSYCHOLOGIST,
      ),
      true,
    );
  });

  it("keeps final statuses final and prevents admin transitions", () => {
    assert.equal(
      canTransitionAppointment(
        AppointmentStatus.REFUSED,
        AppointmentStatus.PENDING,
        Role.PSYCHOLOGIST,
      ),
      false,
    );
    assert.equal(
      canTransitionAppointment(
        AppointmentStatus.CONFIRMED,
        AppointmentStatus.COMPLETED,
        Role.ADMIN,
      ),
      false,
    );
  });
});
