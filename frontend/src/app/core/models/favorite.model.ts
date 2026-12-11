import { PsychologistSummary } from './psychologist.model';

export interface FavoriteItem extends PsychologistSummary {
  isFavorite: true;
}
