import { AppointmentStatus } from './appointment.model';
import { PsychologistSummary } from './psychologist.model';

export interface Review {
  id: string;
  appointmentId: string;
  rating: number;
  comment: string | null;
  isHidden: boolean;
  createdAt: string;
}

export interface CreateReviewInput {
  appointmentId: string;
  rating: number;
  comment?: string;
}

export interface MyReview extends Review {
  appointmentDate: string;
  appointmentStatus: AppointmentStatus;
  psychologist: Pick<
    PsychologistSummary,
    'id' | 'firstName' | 'lastName' | 'city' | 'photoUrl'
  >;
}

export interface PublicReview extends Omit<Review, 'isHidden'> {
  patientName: string;
  appointmentDate: string;
}

export interface ReviewPage {
  items: PublicReview[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    averageRating: number | null;
    reviewCount: number;
  };
}
