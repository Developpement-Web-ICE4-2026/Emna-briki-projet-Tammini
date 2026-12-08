export interface Specialty {
  id: string;
  name: string;
  description: string | null;
}

export interface SpecialtyInput {
  name: string;
  description: string | null;
}

export interface ConcernCategorySummary {
  id: string;
  name: string;
}

export interface ConcernCategory extends ConcernCategorySummary {
  concerns?: ConcernSummary[];
}

export interface ConcernSummary {
  id: string;
  name: string;
  categoryId: string;
}

export interface Concern extends ConcernSummary {
  category: ConcernCategorySummary;
  specialties: Specialty[];
}

export interface ConcernInput {
  name: string;
  categoryId: string;
  specialtyIds?: string[];
}

export interface ConcernSpecialtiesInput {
  specialtyIds: string[];
}

export interface AgeGroup {
  id: string;
  name: string;
  minAge: number;
  maxAge: number | null;
}

export interface AgeGroupInput {
  name: string;
  minAge: number;
  maxAge: number | null;
}
