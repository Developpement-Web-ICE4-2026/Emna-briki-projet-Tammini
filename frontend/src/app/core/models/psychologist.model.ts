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
