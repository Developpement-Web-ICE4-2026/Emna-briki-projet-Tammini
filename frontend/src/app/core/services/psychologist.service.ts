import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, catchError, finalize, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  PsychologistProfile,
  PsychologistSearchFilters,
  PsychologistSearchResponse,
  PsychologistSummary,
} from '../models/psychologist.model';

@Injectable({ providedIn: 'root' })
export class PsychologistService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly _items = signal<PsychologistSummary[]>([]);
  private readonly _total = signal(0);
  private readonly _loading = signal(false);
  private readonly _filters = signal<PsychologistSearchFilters>({});
  private readonly _error = signal<string | null>(null);
  private readonly _profile = signal<PsychologistProfile | null>(null);
  private readonly _profileLoading = signal(false);
  private readonly _profileErrorStatus = signal<number | null>(null);

  readonly items = this._items.asReadonly();
  readonly total = this._total.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly filters = this._filters.asReadonly();
  readonly error = this._error.asReadonly();
  readonly profile = this._profile.asReadonly();
  readonly profileLoading = this._profileLoading.asReadonly();
  readonly profileErrorStatus = this._profileErrorStatus.asReadonly();

  search(filters: PsychologistSearchFilters): Observable<PsychologistSearchResponse> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }

    this._filters.set(filters);
    this._loading.set(true);
    this._error.set(null);

    return this.http
      .get<PsychologistSearchResponse>(`${this.apiUrl}/psychologists`, { params })
      .pipe(
        tap((response) => {
          this._items.set(response.items);
          this._total.set(response.total);
        }),
        catchError((error: { status?: number }) => {
          this._items.set([]);
          this._total.set(0);
          this._error.set(
            error.status === 0
              ? 'Le service de recherche est momentanément indisponible.'
              : 'Les profils n’ont pas pu être chargés. Veuillez réessayer.',
          );
          return throwError(() => error);
        }),
        finalize(() => this._loading.set(false)),
      );
  }

  getById(id: string): Observable<PsychologistProfile> {
    this._profile.set(null);
    this._profileLoading.set(true);
    this._profileErrorStatus.set(null);

    return this.http.get<PsychologistProfile>(`${this.apiUrl}/psychologists/${id}`).pipe(
      tap((profile) => this._profile.set(profile)),
      catchError((error: { status?: number }) => {
        this._profileErrorStatus.set(error.status ?? null);
        return throwError(() => error);
      }),
      finalize(() => this._profileLoading.set(false)),
    );
  }
}
