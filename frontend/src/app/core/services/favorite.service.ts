import { HttpClient } from '@angular/common/http';
import { effect, inject, Injectable, signal } from '@angular/core';
import { EMPTY, Observable, catchError, finalize, map, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { apiErrorMessage } from '../../shared/utils/api-error-message';
import { AuthService } from './auth.service';
import { FavoriteItem } from '../models/favorite.model';

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly apiUrl = `${environment.apiUrl}/favorites`;
  private readonly _items = signal<FavoriteItem[]>([]);
  private readonly _favoriteIds = signal<ReadonlySet<string>>(new Set());
  private readonly _savingIds = signal<ReadonlySet<string>>(new Set());
  private readonly _loading = signal(false);
  private readonly _loaded = signal(false);
  private readonly _error = signal<string | null>(null);
  private ownerId: string | null = null;
  private loadingOwnerId: string | null = null;
  private stateVersion = 0;

  readonly items = this._items.asReadonly();
  readonly favoriteIds = this._favoriteIds.asReadonly();
  readonly savingIds = this._savingIds.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly loaded = this._loaded.asReadonly();
  readonly error = this._error.asReadonly();

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      if (!this.auth.isAuthenticated() || !user || user.role !== 'PATIENT') {
        this.reset();
      } else if (this.ownerId && this.ownerId !== user.id) {
        this.reset();
      }
    });
  }

  isFavorite(psychologistId: string): boolean {
    return this._favoriteIds().has(psychologistId);
  }

  ensureLoaded(): void {
    const patientId = this.currentPatientId();
    if (!patientId) return;
    this.prepareForPatient(patientId);
    if (this._loaded() || this.loadingOwnerId === patientId) return;
    this.loadFavorites().subscribe();
  }

  loadFavorites(): Observable<FavoriteItem[]> {
    const patientId = this.currentPatientId();
    if (!patientId) {
      this._error.set('Connectez-vous avec un compte patient pour consulter vos favoris.');
      return EMPTY;
    }

    this.prepareForPatient(patientId);
    if (this.loadingOwnerId === patientId) return EMPTY;

    const version = this.stateVersion;
    this.loadingOwnerId = patientId;
    this._loading.set(true);
    this._error.set(null);

    return this.http.get<FavoriteItem[]>(this.apiUrl).pipe(
      tap((items) => {
        if (version === this.stateVersion && this.currentPatientId() === patientId) {
          this._items.set(items);
          this._favoriteIds.set(new Set(items.map((item) => item.id)));
          this._loaded.set(true);
        }
      }),
      catchError((error: unknown) => {
        if (version === this.stateVersion) {
          this._error.set(apiErrorMessage(error, 'Impossible de charger vos favoris.'));
        }
        return EMPTY;
      }),
      finalize(() => {
        if (version === this.stateVersion) {
          this.loadingOwnerId = null;
          this._loading.set(false);
        }
      }),
    );
  }

  toggle(psychologistId: string): Observable<void> {
    const patientId = this.currentPatientId();
    if (!patientId) {
      return throwError(() => new Error('Connectez-vous avec un compte patient.'));
    }

    this.prepareForPatient(patientId);
    if (this._savingIds().has(psychologistId)) return EMPTY;

    const wasFavorite = this.isFavorite(psychologistId);
    const previousItems = this._items();
    const removedItemIndex = previousItems.findIndex((item) => item.id === psychologistId);
    const removedItem = removedItemIndex >= 0 ? previousItems[removedItemIndex] : null;
    const version = this.stateVersion;

    this._error.set(null);
    this._favoriteIds.update((ids) => {
      const next = new Set(ids);
      if (wasFavorite) next.delete(psychologistId);
      else next.add(psychologistId);
      return next;
    });
    if (wasFavorite) {
      this._items.update((items) => items.filter((item) => item.id !== psychologistId));
    }
    this._savingIds.update((ids) => new Set([...ids, psychologistId]));

    const request = wasFavorite
      ? this.http.delete<unknown>(`${this.apiUrl}/${psychologistId}`)
      : this.http.post<unknown>(this.apiUrl, { psychologistId });

    return request.pipe(
      map(() => undefined),
      catchError((error: unknown) => {
        if (version === this.stateVersion) {
          this._favoriteIds.update((ids) => {
            const restored = new Set(ids);
            if (wasFavorite) restored.add(psychologistId);
            else restored.delete(psychologistId);
            return restored;
          });
          if (removedItem && !this._items().some((item) => item.id === psychologistId)) {
            this._items.update((items) => {
              const restored = [...items];
              restored.splice(Math.min(removedItemIndex, restored.length), 0, removedItem);
              return restored;
            });
          }
          this._error.set(
            apiErrorMessage(error, 'Impossible de mettre à jour vos favoris. Réessayez.'),
          );
        }
        return throwError(() => error);
      }),
      finalize(() => {
        if (version === this.stateVersion) {
          this._savingIds.update((ids) => {
            const next = new Set(ids);
            next.delete(psychologistId);
            return next;
          });
        }
      }),
    );
  }

  private currentPatientId(): string | null {
    const user = this.auth.currentUser();
    return this.auth.isAuthenticated() && user?.role === 'PATIENT' ? user.id : null;
  }

  private prepareForPatient(patientId: string): void {
    if (this.ownerId !== patientId) {
      this.reset();
      this.ownerId = patientId;
    }
  }

  private reset(): void {
    this.stateVersion += 1;
    this.ownerId = null;
    this.loadingOwnerId = null;
    this._items.set([]);
    this._favoriteIds.set(new Set());
    this._savingIds.set(new Set());
    this._loading.set(false);
    this._loaded.set(false);
    this._error.set(null);
  }
}
