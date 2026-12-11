import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ReviewService } from '../../core/services/review.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { StarRatingComponent } from '../../shared/components/star-rating/star-rating.component';
import { NotificationService } from '../../core/services/notification.service';
import { MyReview } from '../../core/models/review.model';
import { apiErrorMessage } from '../../shared/utils/api-error-message';

@Component({
  selector: 'app-patient-reviews-page',
  imports: [RouterLink, StarRatingComponent, ConfirmDialogComponent],
  template: `
    <main class="space-y-6">
      <header>
        <p class="text-sm font-semibold text-ink/60">Votre suivi</p>
        <h2 class="mt-1 font-serif text-3xl font-medium text-ink">Mes avis</h2>
        <p class="mt-2 text-sm leading-6 text-ink/70">
          Retrouvez les avis que vous avez partagés après vos rendez-vous.
        </p>
      </header>

      @if (reviews.mineLoading()) {
        <p class="rounded-2xl bg-white p-8 text-center text-sm text-ink/65 shadow-sm" role="status">
          Chargement de vos avis…
        </p>
      } @else if (reviews.mineError()) {
        <section class="rounded-2xl border border-blush bg-white p-6 text-center" role="alert">
          <p class="text-sm text-ink">{{ reviews.mineError() }}</p>
          <button
            class="mt-4 rounded-xl border border-ink/20 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-soft-blue/30 focus-visible:outline-2 focus-visible:outline-primary"
            type="button"
            (click)="reload()"
          >Réessayer</button>
        </section>
      } @else if (reviews.mine().length === 0) {
        <section class="rounded-2xl bg-white px-6 py-10 text-center shadow-sm">
          <h3 class="font-serif text-2xl font-medium text-ink">Vous n’avez pas encore publié d’avis</h3>
          <p class="mt-2 text-sm leading-6 text-ink/70">
            Après un rendez-vous terminé, vous pourrez partager votre expérience ici.
          </p>
          <a
            class="mt-5 inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-ink hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-primary"
            routerLink="/patient/history"
          >Voir mon historique</a>
        </section>
      } @else {
        @if (deleteError()) {
          <p class="rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
            {{ deleteError() }}
          </p>
        }
        <section class="space-y-4" aria-label="Mes avis publiés">
          @for (review of reviews.mine(); track review.id) {
            <article class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <a
                    class="font-serif text-xl font-medium text-ink underline decoration-primary underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary"
                    [routerLink]="['/psychologists', review.psychologist.id]"
                  >{{ review.psychologist.firstName }} {{ review.psychologist.lastName }}</a>
                  <p class="mt-1 text-sm text-ink/65">
                    Rendez-vous du {{ formatDate(review.appointmentDate) }}
                  </p>
                </div>
                @if (review.isHidden) {
                  <span class="rounded-lg bg-beige/40 px-3 py-2 text-sm text-ink/75">
                    Cet avis a été masqué par la modération
                  </span>
                } @else {
                  <button
                    class="min-h-11 rounded-xl border border-ink/20 px-4 py-2 text-sm font-semibold text-ink hover:bg-blush/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
                    type="button"
                    [disabled]="reviews.deletingIds().has(review.id)"
                    (click)="requestDelete(review)"
                  >Supprimer</button>
                }
              </div>
              <app-star-rating class="mt-3 block" [value]="review.rating" />
              @if (review.comment) {
                <p class="mt-3 whitespace-pre-line text-sm leading-6 text-ink/75">
                  {{ review.comment }}
                </p>
              }
            </article>
          }
        </section>
      }
    </main>

    @if (pendingDelete(); as review) {
      <app-confirm-dialog
        title="Supprimer cet avis ?"
        [message]="deleteConfirmationMessage(review)"
        (confirmed)="confirmDelete()"
        (cancelled)="pendingDelete.set(null)"
      />
    }
  `,
})
export class PatientReviewsPageComponent {
  readonly reviews = inject(ReviewService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);
  readonly pendingDelete = signal<MyReview | null>(null);
  readonly deleteError = signal<string | null>(null);

  constructor() {
    this.reload();
  }

  reload(): void {
    this.reviews
      .loadMine()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  requestDelete(review: MyReview): void {
    this.deleteError.set(null);
    this.pendingDelete.set(review);
  }

  deleteConfirmationMessage(review: MyReview): string {
    return `La note de ${review.rating} sur 5 disparaîtra du profil du psychologue. Vous pourrez laisser un nouvel avis ensuite.`;
  }

  confirmDelete(): void {
    const review = this.pendingDelete();
    this.pendingDelete.set(null);
    if (!review) return;

    this.deleteError.set(null);
    this.reviews
      .deleteReview(review.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.notifications.show('Votre avis a été supprimé.'),
        error: (error: unknown) =>
          this.deleteError.set(
            apiErrorMessage(error, 'Impossible de supprimer votre avis. Réessayez.'),
          ),
      });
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
