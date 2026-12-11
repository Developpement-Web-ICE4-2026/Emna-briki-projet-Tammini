import { AppointmentStatus } from './appointment.model';
import { VerificationStatus } from './psychologist.model';

export interface AdminStatistics {
  users: {
    total: number;
    patients: number;
    psychologists: number;
    suspendedAccounts: number;
  };
  psychologists: {
    pending: number;
    verified: number;
    refused: number;
    toComplete: number;
  };
  appointments: {
    total: number;
    byStatus: Record<AppointmentStatus, number>;
  };
  reviews: {
    totalVisible: number;
    totalHidden: number;
    averageRating: number | null;
  };
}

export interface PsychologistVerificationStat {
  status: VerificationStatus;
  countKey: keyof AdminStatistics['psychologists'];
}
