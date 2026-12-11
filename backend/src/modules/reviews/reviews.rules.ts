import { AppointmentStatus } from "@prisma/client";
import { AppError } from "../../utils/app-error";

export interface ReviewableAppointment {
  patientId: string;
  status: AppointmentStatus;
}

export interface DeletableReview {
  isHidden: boolean;
  appointment: { patientId: string };
}

export function assertReviewCanBeDeleted(
  review: DeletableReview | null,
  patientId: string,
): asserts review is DeletableReview {
  if (!review) {
    throw new AppError(404, "Avis introuvable.");
  }
  if (review.appointment.patientId !== patientId) {
    throw new AppError(403, "Vous ne pouvez supprimer que vos propres avis.");
  }
  if (review.isHidden) {
    throw new AppError(
      403,
      "Cet avis a été masqué par la modération et ne peut pas être supprimé.",
    );
  }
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
