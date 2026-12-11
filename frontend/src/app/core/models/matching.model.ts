import { LanguageCode } from './psychologist.model';

export type AvailabilityPreference = 'MORNING' | 'AFTERNOON' | 'EVENING' | 'FLEXIBLE';

export interface MatchingPreferencesInput {
  age: number;
  concernIds: string[];
  preferredLanguage: LanguageCode;
  city: string;
  budgetMin: number | null;
  budgetMax: number | null;
  selectedAvailability: AvailabilityPreference[];
}

export interface MatchingPreferences {
  age: number | null;
  concernIds: string[];
  preferredLanguage: LanguageCode | null;
  city: string | null;
  budgetMin: number | null;
  budgetMax: number | null;
  selectedAvailability: AvailabilityPreference[];
}

export interface MatchingScoreDetails {
  difficulties: number;
  specialties: number;
  age: number;
  city: number;
  language: number;
  budget: number;
}

export interface MatchingResult {
  id: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
  city: string | null;
  consultationPrice: number | null;
  experienceYears: number;
  languages: LanguageCode[];
  specialties: Array<{ id: string; name: string }>;
  concerns: Array<{ id: string; name: string }>;
  averageRating: number | null;
  reviewCount: number;
  score: number;
  scoreDetails: MatchingScoreDetails;
  reasons: string[];
}

export interface MatchingResponse {
  items: MatchingResult[];
  total: number;
  availabilityFilterApplied: boolean;
}
