import { Availability } from './availability.model';

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'REFUSED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'NO_SHOW';

export interface Appointment {
  id: string;
  patientId: string;
  psychologistId: string;
  availabilityId: string;
  appointmentDate: string;
  status: AppointmentStatus;
  createdAt: string;
  availability: Pick<Availability, 'date' | 'startTime' | 'endTime'>;
  psychologist?: {
    id: string;
    photoUrl: string | null;
    city: string | null;
    officeAddress: string | null;
    user: { firstName: string; lastName: string };
  };
  patient?: { firstName: string; lastName: string; phone: string | null };
}

export interface AppointmentQuery {
  status?: AppointmentStatus;
  scope?: 'upcoming' | 'past';
  page?: number;
  limit?: number;
}

export interface AppointmentPage {
  items: Appointment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type AppointmentStatusUpdate = Pick<Appointment, 'status'>;
