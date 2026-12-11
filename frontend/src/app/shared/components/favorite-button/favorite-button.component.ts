import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { FavoriteService } from '../../../core/services/favorite.service';
import { apiErrorMessage } from '../../utils/api-error-message';

@Component({
  selector: 'app-favorite-button',
  template: `
    @if (isVisible()) {
      <div class="flex flex-col items-start gap-1">
        <button
          class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-ink/15 bg-white p-2 text-ink transition-colors hover:bg-blush/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
          type="button"
          [disabled]="isDisabled()"
          [attr.aria-pressed]="isFavorite()"
          [attr.aria-label]="buttonLabel()"
          (click)="activate()"
        >
          <svg
            aria-hidden="true"
            class="h-5 w-5"
            viewBox="0 0 24 24"
            [attr.fill]="isFavorite() ? 'currentColor' : 'none'"
            stroke="currentColor"
            stroke-width="1.7"
          >
            <path
              d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.3 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>

        @if (loadError()) {
          <div class="max-w-40" role="alert">
            <p class="text-xs text-ink/75">{{ loadError() }}</p>
            <button
              class="mt-1 text-xs font-semibold text-ink underline underline-offset-2"
              type="button"
              (click)="retryLoad()"
            >
              Réessayer
            </button>
          </div>
        } @else if (actionError()) {
          <p class="max-w-40 text-xs text-ink/75" role="alert">{{ actionError() }}</p>
        }
      </div>
    }
  `,
})
export class FavoriteButtonComponent {
  private readonly auth = inject(AuthService);
  private readonly favorites = inject(FavoriteService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly psychologistId = input.required<string>();
  readonly psychologistName = input.required<string>();
  readonly confirmRemoval = input(false);
  readonly removalRequested = output<string>();
  readonly actionError = signal<string | null>(null);
  readonly isFavorite = computed(() => this.favorites.isFavorite(this.psychologistId()));
  readonly isVisible = computed(
    () => !this.auth.isAuthenticated() || this.auth.role() === 'PATIENT',
  );
  readonly loadError = computed(() =>
    this.auth.role() === 'PATIENT' && !this.favorites.loaded() && !this.favorites.loading()
      ? this.favorites.error()
      : null,
  );

  constructor() {
    effect(() => {
      if (this.auth.isAuthenticated() && this.auth.role() === 'PATIENT') {
        this.favorites.ensureLoaded();
      }
    });
  }

  isDisabled(): boolean {
    return (
      this.favorites.savingIds().has(this.psychologistId()) ||
      (this.auth.role() === 'PATIENT' && (this.favorites.loading() || !this.favorites.loaded()))
    );
  }

  buttonLabel(): string {
    return this.isFavorite()
      ? `Retirer ${this.psychologistName()} des favoris`
      : `Ajouter ${this.psychologistName()} aux favoris`;
  }

  activate(): void {
    if (!this.auth.isAuthenticated()) {
      void this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url },
      });
      return;
    }
    if (this.auth.role() !== 'PATIENT') return;

    this.actionError.set(null);
    if (this.confirmRemoval() && this.isFavorite()) {
      this.removalRequested.emit(this.psychologistId());
      return;
    }

    this.favorites
      .toggle(this.psychologistId())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        error: (error: unknown) => {
          this.actionError.set(
            apiErrorMessage(error, 'Impossible de mettre à jour vos favoris. Réessayez.'),
          );
        },
      });
  }

  retryLoad(): void {
    this.favorites.loadFavorites().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }
}
