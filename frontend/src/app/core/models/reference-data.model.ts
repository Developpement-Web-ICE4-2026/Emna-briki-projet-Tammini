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

export interface ConcernCategoryWithConcerns extends ConcernCategory {
  concerns: Array<Pick<Concern, 'id' | 'name' | 'categoryId' | 'specialties'>>;
}

export interface AgeGroup {
  id: string;
  name: string;
  minAge: number;
  maxAge: number | null;
}

export type SpecialtyInput = Pick<Specialty, 'name'> & Partial<Pick<Specialty, 'description'>>;
export type ConcernCategoryInput = Pick<ConcernCategory, 'name'>;
export type ConcernInput = Pick<Concern, 'name' | 'categoryId'> & {
  specialtyIds?: string[];
};
export type AgeGroupInput = Pick<AgeGroup, 'name' | 'minAge'> & {
  maxAge?: number | null;
};

export type ReferenceLanguage = LanguageCode;
