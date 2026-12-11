import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReviewService } from '../../core/services/review.service';
import { StarRatingComponent } from '../../shared/components/star-rating/star-rating.component';

@Component({
  selector: 'app-psychologist-reviews-page',
  imports: [StarRatingComponent],
  template: `
    <main class="space-y-6">
      <header>
        <p class="text-sm font-semibold text-ink/60">Votre activité</p>
        <h2 class="mt-1 font-serif text-3xl font-medium text-ink">Avis reçus</h2>
        <p class="mt-2 text-sm leading-6 text-ink/70">
          Les avis affichés ici sont également visibles sur votre profil public.
        </p>
      </header>

      @if (reviews.receivedLoading() && !reviews.received()) {
        <p class="rounded-2xl bg-white p-8 text-center text-sm text-ink/65 shadow-sm" role="status">
          Chargement des avis reçus…
        </p>
      } @else if (reviews.receivedError() && !reviews.received()) {
        <section class="rounded-2xl border border-blush bg-white p-6 text-center" role="alert">
          <p class="text-sm text-ink">{{ reviews.receivedError() }}</p>
          <button
            class="mt-4 rounded-xl border border-ink/20 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-soft-blue/30 focus-visible:outline-2 focus-visible:outline-primary"
            type="button"
            (click)="reload()"
          >Réessayer</button>
        </section>
      } @else if (reviews.received(); as page) {
        @if (reviews.receivedError()) {
          <div class="rounded-xl border border-blush bg-blush/25 p-4" role="alert">
            <p class="text-sm text-ink">{{ reviews.receivedError() }}</p>
            <button
              class="mt-3 rounded-lg border border-ink/20 px-3 py-2 text-sm font-semibold text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-primary"
              type="button"
              (click)="loadMore(page.meta.page + 1)"
            >Réessayer</button>
          </div>
        }
        @if (page.meta.reviewCount > 0) {
          <section class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm" aria-label="Statistiques des avis">
            <p class="text-sm font-semibold text-ink">Note moyenne reçue</p>
            <app-star-rating
              class="mt-2 block"
              [value]="page.meta.averageRating ?? 0"
              [count]="page.meta.reviewCount"
            />
          </section>
        }

        @if (page.items.length === 0) {
          <section class="rounded-2xl bg-white px-6 py-10 text-center shadow-sm">
            <h3 class="font-serif text-2xl font-medium text-ink">Aucun avis pour le moment</h3>
            <p class="mt-2 text-sm leading-6 text-ink/70">
              Les patients pourront laisser un avis après un rendez-vous terminé.
            </p>
          </section>
        } @else {
          <section class="space-y-4" aria-label="Liste des avis reçus">
            @for (review of page.items; track review.id) {
              <article class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <h3 class="font-serif text-xl font-medium text-ink">{{ review.patientName }}</h3>
                  <p class="text-sm text-ink/60">{{ formatDate(review.createdAt) }}</p>
                </div>
                <app-star-rating class="mt-2 block" [value]="review.rating" />
                @if (review.comment) {
                  <p class="mt-3 whitespace-pre-line text-sm leading-6 text-ink/75">
                    {{ review.comment }}
                  </p>
                }
              </article>
            }
          </section>
          @if (page.meta.page < page.meta.totalPages) {
            <button
              class="rounded-xl border border-primary px-4 py-2.5 text-sm font-semibold text-ink hover:bg-soft-blue/35 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              type="button"
              [disabled]="reviews.receivedLoading()"
              (click)="loadMore(page.meta.page + 1)"
            >{{ reviews.receivedLoading() ? 'Chargement…' : 'Voir plus' }}</button>
          }
        }
      }
    </main>
  `,
})
export class PsychologistReviewsPageComponent {
  readonly reviews = inject(ReviewService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.reload();
  }

  reload(): void {
    this.reviews
      .loadReceived()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  loadMore(page: number): void {
    this.reviews
      .loadReceived(page, true)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  formatDate(value: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      timeZone: 'Africa/Tunis',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(value));
  }
}
