export type LanguageCode = 'AR' | 'FR' | 'EN';
export type VerificationStatus = 'EN_ATTENTE' | 'VERIFIE' | 'REFUSE' | 'A_COMPLETER';
export type PsychologistSort = 'name' | 'price_asc' | 'price_desc' | 'experience';

export interface PsychologistReference {
  id: string;
  name: string;
}

export interface PsychologistAgeGroup extends PsychologistReference {
  minAge: number;
  maxAge: number | null;
}

export interface PsychologistSummary {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
  city: string | null;
  consultationPrice: number | null;
  experienceYears: number;
  languages: LanguageCode[];
  specialties: PsychologistReference[];
  concerns: PsychologistReference[];
  averageRating: number | null;
  reviewCount: number;
}

export interface PsychologistProfile extends PsychologistSummary {
  biography: string | null;
  diplomas: string | null;
  officeAddress: string | null;
  ageGroups: PsychologistAgeGroup[];
}

export interface PsychologistOwnProfile {
  id: string;
  userId: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    city: string | null;
  };
  biography: string | null;
  photoUrl: string | null;
  diplomas: string | null;
  licenseNumber: string | null;
  experienceYears: number;
  consultationPrice: number | null;
  city: string | null;
  officeAddress: string | null;
  languages: LanguageCode[];
  verificationStatus: VerificationStatus;
  verificationComment: string | null;
  specialties: PsychologistReference[];
  concerns: Array<PsychologistReference & { category: PsychologistReference }>;
  ageGroups: PsychologistAgeGroup[];
  createdAt: string;
  updatedAt: string;
}

export interface PsychologistProfileUpdate {
  biography: string | null;
  photoUrl: string | null;
  diplomas: string | null;
  licenseNumber: string | null;
  experienceYears: number;
  consultationPrice: number | null;
  city: string | null;
  officeAddress: string | null;
  languages: LanguageCode[];
  specialtyIds: string[];
  concernIds: string[];
  ageGroupIds: string[];
}

export interface VerificationListItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  city: string | null;
  diplomas: string | null;
  licenseNumber: string | null;
  verificationStatus: VerificationStatus;
  updatedAt: string;
}

export type VerificationDecisionStatus = Exclude<VerificationStatus, 'EN_ATTENTE'>;

export interface VerificationDecision {
  status: VerificationDecisionStatus;
  comment?: string;
}

export interface PsychologistSearchResponse {
  items: PsychologistSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PsychologistSearchFilters {
  search?: string;
  city?: string;
  specialtyId?: string;
  concernId?: string;
  ageGroupId?: string;
  language?: LanguageCode;
  priceMin?: number;
  priceMax?: number;
  sort?: PsychologistSort;
  page?: number;
  limit?: number;
}
