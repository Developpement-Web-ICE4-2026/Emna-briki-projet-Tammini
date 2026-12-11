import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatchingService } from '../../core/services/matching.service';
import { apiErrorMessage } from '../../shared/utils/api-error-message';
import { PsychologistCardComponent } from '../psychologists/psychologist-card.component';

@Component({
  selector: 'app-matching-results-page',
  imports: [RouterLink, PsychologistCardComponent],
  template: `
    <main class="space-y-6">
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="text-sm font-semibold tracking-wide text-ink/60">VOTRE SÉLECTION</p>
          <h2 class="mt-1 font-serif text-3xl font-medium text-ink">Des profils selon vos critères</h2>
        </div>
        <a
          class="rounded-xl border border-ink/20 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-primary"
          routerLink="/matching"
        >Modifier mes réponses</a>
      </header>

      <p class="rounded-xl border border-lavender/70 bg-lavender/25 px-4 py-3 text-sm leading-6 text-ink">
        Le score indique la compatibilité avec les critères que vous avez renseignés. Il ne mesure
        pas la qualité d’un professionnel et ne constitue pas un diagnostic.
      </p>

      @if (matchingService.loadingResults()) {
        <div class="space-y-4" role="status" aria-label="Chargement des recommandations">
          <p class="rounded-2xl bg-white p-8 text-center text-sm text-ink/70 shadow-sm">
            Nous recherchons les profils qui correspondent à vos critères…
          </p>
        </div>
      } @else if (error()) {
        <section class="rounded-2xl border border-blush bg-white p-6 text-center shadow-sm" role="alert">
          <h3 class="font-serif text-2xl font-medium text-ink">
            {{ needsPreferences() ? 'Commencez par le questionnaire' : 'Les recommandations ne sont pas disponibles' }}
          </h3>
          <p class="mx-auto mt-2 max-w-xl text-sm leading-6 text-ink/70">{{ error() }}</p>
          @if (needsPreferences()) {
            <a class="mt-5 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink" routerLink="/matching">
              Répondre au questionnaire
            </a>
          } @else {
            <button
              class="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              type="button"
              (click)="loadResults()"
            >Réessayer</button>
          }
        </section>
      } @else if (matchingService.results(); as response) {
        @if (!response.availabilityFilterApplied) {
          <p class="rounded-xl border border-beige bg-beige/30 px-4 py-3 text-sm leading-6 text-ink" role="status">
            Aucun profil n’a de créneau correspondant à vos horaires préférés pour le moment.
            Voici tout de même les profils les plus compatibles selon vos autres critères.
          </p>
        }

        @if (response.items.length === 0) {
          <section class="rounded-2xl bg-white px-6 py-12 text-center shadow-sm">
            <h3 class="font-serif text-2xl font-medium text-ink">Aucun profil trouvé</h3>
            <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/70">
              Aucun profil vérifié ne correspond pour le moment. Vous pouvez ajuster vos réponses et réessayer.
            </p>
            <a class="mt-5 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink" routerLink="/matching">
              Modifier mes réponses
            </a>
          </section>
        } @else {
          <p class="text-sm text-ink/70">
            Profils 1 à {{ response.items.length }} sur {{ response.total }}
          </p>
          <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            @for (psychologist of response.items; track psychologist.id) {
              <app-psychologist-card
                [psychologist]="psychologist"
                [score]="psychologist.score"
                [reasons]="psychologist.reasons"
                (viewProfile)="openProfile($event)"
              />
            }
          </div>
        }
      }
    </main>
  `,
})
export class MatchingResultsPageComponent {
  private readonly router = inject(Router);
  readonly matchingService = inject(MatchingService);
  readonly error = signal<string | null>(null);
  readonly needsPreferences = signal(false);

  constructor() {
    this.loadResults();
  }

  loadResults(): void {
    this.error.set(null);
    this.needsPreferences.set(false);
    this.matchingService.findMatches().subscribe({
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 404) {
          this.needsPreferences.set(true);
          this.error.set('Enregistrez vos réponses pour recevoir des recommandations personnalisées.');
          return;
        }
        this.error.set(apiErrorMessage(error, 'Impossible de charger les recommandations. Réessayez.'));
      },
    });
  }

  openProfile(id: string): void {
    void this.router.navigate(['/psychologists', id]);
  }
}
