import { AppointmentStatus, Role } from "@prisma/client";

const allowedTransitions: Record<
  AppointmentStatus,
  Partial<Record<Role, readonly AppointmentStatus[]>>
> = {
  PENDING: {
    PSYCHOLOGIST: ["CONFIRMED", "REFUSED"],
    PATIENT: ["CANCELLED"],
  },
  CONFIRMED: {
    PSYCHOLOGIST: ["CANCELLED", "COMPLETED", "NO_SHOW"],
    PATIENT: ["CANCELLED"],
  },
  REFUSED: {},
  CANCELLED: {},
  COMPLETED: {},
  NO_SHOW: {},
};

export function canTransitionAppointment(
  current: AppointmentStatus,
  next: AppointmentStatus,
  role: Role,
): boolean {
  return allowedTransitions[current][role]?.includes(next) ?? false;
}
