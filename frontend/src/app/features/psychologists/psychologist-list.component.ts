import { Component, input, output } from '@angular/core';
import { PsychologistSummary } from '../../core/models/psychologist.model';
import { PsychologistCardComponent } from './psychologist-card.component';

@Component({
  selector: 'app-psychologist-list',
  imports: [PsychologistCardComponent],
  template: `
    @if (loading()) {
      <div
        class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
        role="status"
        aria-label="Chargement des profils"
      >
        @for (card of skeletonCards; track card) {
          <div class="overflow-hidden rounded-2xl border border-ink/10 bg-white">
            <div class="aspect-[16/10] animate-pulse bg-soft-blue/50 motion-reduce:animate-none"></div>
            <div class="space-y-4 p-5">
              <div class="h-6 w-3/5 animate-pulse rounded bg-beige/60 motion-reduce:animate-none"></div>
              <div class="h-4 w-2/5 animate-pulse rounded bg-soft-blue/50 motion-reduce:animate-none"></div>
              <div class="h-8 w-4/5 animate-pulse rounded-full bg-lavender/45 motion-reduce:animate-none"></div>
              <div class="h-10 w-full animate-pulse rounded-xl bg-sage/35 motion-reduce:animate-none"></div>
            </div>
          </div>
        }
      </div>
    } @else if (psychologists().length === 0) {
      <div class="rounded-2xl border border-ink/10 bg-white px-6 py-12 text-center">
        <h2 class="font-serif text-2xl font-medium text-ink">Aucun profil ne correspond</h2>
        <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/70">
          Essayez d'élargir votre recherche ou de retirer certains filtres.
        </p>
      </div>
    } @else {
      <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        @for (psychologist of psychologists(); track psychologist.id) {
          <app-psychologist-card
            [psychologist]="psychologist"
            (viewProfile)="selected.emit($event)"
          />
        }
      </div>
    }
  `,
})
export class PsychologistListComponent {
  readonly psychologists = input<PsychologistSummary[]>([]);
  readonly loading = input(false);
  readonly selected = output<string>();
  readonly skeletonCards = [1, 2, 3, 4, 5, 6];
}
