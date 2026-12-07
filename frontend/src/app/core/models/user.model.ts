export type Role = 'PATIENT' | 'PSYCHOLOGIST' | 'ADMIN';

export type AccountStatus = 'ACTIVE' | 'SUSPENDED';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  status: AccountStatus;
  dateOfBirth: string | null;
  phone: string | null;
  city: string | null;
  createdAt: string;
  updatedAt: string;
}
