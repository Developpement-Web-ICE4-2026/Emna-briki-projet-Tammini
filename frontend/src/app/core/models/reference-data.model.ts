import { LanguageCode } from './psychologist.model';

export interface Specialty {
  id: string;
  name: string;
  description: string | null;
}

export interface ConcernCategory {
  id: string;
  name: string;
}

export interface Concern {
  id: string;
  name: string;
  categoryId: string;
  category: ConcernCategory;
  specialties: Specialty[];
}

export interface AgeGroup {
  id: string;
  name: string;
  minAge: number;
  maxAge: number | null;
}

export type ReferenceLanguage = LanguageCode;
