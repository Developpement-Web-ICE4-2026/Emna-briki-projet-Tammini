import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoriteItem } from '../../core/models/favorite.model';
import { FavoriteService } from '../../core/services/favorite.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { FavoriteButtonComponent } from '../../shared/components/favorite-button/favorite-button.component';
import { StarRatingComponent } from '../../shared/components/star-rating/star-rating.component';
import { LanguagePipe } from '../../shared/pipes/language.pipe';
import { TndPricePipe } from '../../shared/pipes/tnd-price.pipe';
import { apiErrorMessage } from '../../shared/utils/api-error-message';

@Component({
  selector: 'app-patient-favorites-page',
  imports: [
    RouterLink,
    ConfirmDialogComponent,
    FavoriteButtonComponent,
    StarRatingComponent,
    LanguagePipe,
    TndPricePipe,
  ],
  template: `
    <main class="min-h-[65vh]">
      <header>
        <p class="text-xs font-semibold tracking-[0.16em] text-primary">VOS PROFILS REPÉRÉS</p>
        <h1 class="mt-2 font-serif text-3xl font-medium text-ink md:text-4xl">Mes favoris</h1>
        <p class="mt-3 max-w-2xl text-sm leading-6 text-ink/70">
          Retrouvez ici les profils que vous souhaitez garder à portée de main.
        </p>
      </header>

      @if (favorites.error() && !favorites.loaded()) {
        <div class="mt-6 rounded-xl border border-blush bg-blush/25 p-4" role="alert">
          <p class="text-sm text-ink">{{ favorites.error() }}</p>
          @if (!favorites.loaded()) {
            <button
              class="mt-3 rounded-lg border border-ink/20 px-3 py-2 text-sm font-semibold text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-primary"
              type="button"
              [disabled]="favorites.loading()"
              (click)="reload()"
            >
              Réessayer
            </button>
          }
        </div>
      }

      @if (favorites.loading() && !favorites.loaded()) {
        <p class="mt-7 rounded-2xl bg-white p-6 text-sm text-ink/70" role="status">
          Chargement de vos favoris…
        </p>
      } @else if (favorites.loaded() && favorites.items().length === 0) {
        <section
          class="mt-7 rounded-2xl border border-ink/10 bg-white px-6 py-12 text-center shadow-sm"
        >
          <h2 class="font-serif text-2xl font-medium text-ink">Aucun favori pour le moment</h2>
          <p class="mx-auto mt-3 max-w-lg text-sm leading-6 text-ink/70">
            Parcourez les profils et ajoutez ceux que vous souhaitez retrouver plus tard.
          </p>
          <a
            class="mt-6 inline-flex min-h-11 items-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-ink hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            routerLink="/psychologists"
            >Découvrir les psychologues</a
          >
        </section>
      } @else if (favorites.loaded()) {
        <ul class="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          @for (favorite of favorites.items(); track favorite.id) {
            <li>
              <article
                class="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm"
              >
                @if (favorite.photoUrl) {
                  <img
                    class="aspect-[4/3] w-full object-cover object-center"
                    [src]="favorite.photoUrl"
                    [alt]="'Photo de ' + fullName(favorite)"
                    loading="lazy"
                  />
                } @else {
                  <div
                    class="flex aspect-[4/3] items-center justify-center bg-soft-blue/35 font-serif text-5xl text-ink/60"
                    aria-hidden="true"
                  >
                    {{ initials(favorite) }}
                  </div>
                }

                <div class="flex flex-1 flex-col p-5">
                  <div class="flex items-start justify-between gap-3">
                    <h2
                      class="min-w-0 break-words font-serif text-2xl font-medium leading-tight text-ink"
                    >
                      {{ fullName(favorite) }}
                    </h2>
                    <app-favorite-button
                      [psychologistId]="favorite.id"
                      [psychologistName]="fullName(favorite)"
                      [confirmRemoval]="true"
                      (removalRequested)="requestRemoval($event)"
                    />
                  </div>
                  @if (favorite.reviewCount > 0) {
                    <app-star-rating
                      class="mt-2 block"
                      [value]="favorite.averageRating ?? 0"
                      [count]="favorite.reviewCount"
                    />
                  }
                  <p class="mt-3 text-sm text-ink/70">
                    {{ favorite.city || 'Ville non renseignée' }}
                  </p>

                  @if (favorite.specialties.length > 0) {
                    <ul class="mt-4 flex flex-wrap gap-2" aria-label="Spécialités">
                      @for (specialty of favorite.specialties; track specialty.id) {
                        <li
                          class="max-w-full break-words rounded-full bg-lavender/45 px-3 py-1 text-xs font-medium text-ink"
                        >
                          {{ specialty.name }}
                        </li>
                      }
                    </ul>
                  }

                  <p class="mt-4 text-sm leading-6 text-ink/70">
                    {{ favorite.languages | language }}
                  </p>
                  <p class="mt-auto pt-5">
                    <span class="block text-xs text-ink/60">Consultation</span>
                    <span class="font-semibold text-ink">{{
                      favorite.consultationPrice | tndPrice
                    }}</span>
                  </p>
                  <a
                    class="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-ink hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    [routerLink]="['/psychologists', favorite.id]"
                    >Voir le profil</a
                  >
                </div>
              </article>
            </li>
          }
        </ul>
      }

      @if (removalError()) {
        <p
          class="mt-5 rounded-xl border border-blush bg-blush/25 p-4 text-sm text-ink"
          role="alert"
        >
          {{ removalError() }}
        </p>
      }
    </main>

    @if (pendingRemoval(); as favorite) {
      <app-confirm-dialog
        title="Retirer ce profil des favoris ?"
        [message]="'Le profil de ' + fullName(favorite) + ' sera retiré de votre liste.'"
        (confirmed)="confirmRemoval()"
        (cancelled)="pendingRemoval.set(null)"
      />
    }
  `,
})
export class PatientFavoritesPageComponent {
  readonly favorites = inject(FavoriteService);
  readonly pendingRemoval = signal<FavoriteItem | null>(null);
  readonly removalError = signal<string | null>(null);

  constructor() {
    this.reload();
  }

  fullName(favorite: FavoriteItem): string {
    return `${favorite.firstName} ${favorite.lastName}`;
  }

  initials(favorite: FavoriteItem): string {
    return `${favorite.firstName.charAt(0)}${favorite.lastName.charAt(0)}`;
  }

  reload(): void {
    this.favorites.loadFavorites().subscribe();
  }

  requestRemoval(psychologistId: string): void {
    this.pendingRemoval.set(
      this.favorites.items().find((favorite) => favorite.id === psychologistId) ?? null,
    );
  }

  confirmRemoval(): void {
    const favorite = this.pendingRemoval();
    this.pendingRemoval.set(null);
    if (!favorite) return;
    this.removalError.set(null);
    this.favorites.toggle(favorite.id).subscribe({
      error: (error: unknown) => {
        this.removalError.set(
          apiErrorMessage(error, 'Impossible de retirer ce profil de vos favoris. Réessayez.'),
        );
      },
    });
  }
}
