export type AvailabilityStatus = 'AVAILABLE' | 'BOOKED';

export interface Availability {
  id: string;
  psychologistId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: AvailabilityStatus;
}

export interface AvailabilityInput {
  date: string;
  startTime: string;
  endTime: string;
}

export interface AvailabilityFilters {
  from?: string;
  to?: string;
  status?: AvailabilityStatus;
  psychologistId?: string;
}
