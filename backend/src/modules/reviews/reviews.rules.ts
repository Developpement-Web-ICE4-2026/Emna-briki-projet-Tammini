import { AppointmentStatus } from "@prisma/client";
import { AppError } from "../../utils/app-error";

export interface ReviewableAppointment {
  patientId: string;
  status: AppointmentStatus;
}

export function assertOwnCompletedAppointment(
  appointment: ReviewableAppointment | null,
  patientId: string,
): asserts appointment is ReviewableAppointment {
  if (!appointment) {
    throw new AppError(404, "Rendez-vous introuvable.");
  }
  if (appointment.patientId !== patientId) {
    throw new AppError(403, "Vous ne pouvez laisser un avis que sur votre rendez-vous.");
  }
  if (appointment.status !== AppointmentStatus.COMPLETED) {
    throw new AppError(409, "Un avis est possible uniquement après un rendez-vous terminé.");
  }
}

export function assertReviewDoesNotExist(exists: boolean): void {
  if (exists) {
    throw new AppError(409, "Vous avez déjà laissé un avis pour ce rendez-vous.");
  }
}
