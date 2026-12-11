import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, finalize, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  MatchingPreferences,
  MatchingPreferencesInput,
  MatchingResponse,
} from '../models/matching.model';

@Injectable({ providedIn: 'root' })
export class MatchingService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/matching`;
  private readonly _preferences = signal<MatchingPreferences | null>(null);
  private readonly _results = signal<MatchingResponse | null>(null);
  private readonly _loadingPreferences = signal(false);
  private readonly _savingPreferences = signal(false);
  private readonly _loadingResults = signal(false);

  readonly preferences = this._preferences.asReadonly();
  readonly results = this._results.asReadonly();
  readonly loadingPreferences = this._loadingPreferences.asReadonly();
  readonly savingPreferences = this._savingPreferences.asReadonly();
  readonly loadingResults = this._loadingResults.asReadonly();

  loadPreferences(): Observable<MatchingPreferences> {
    this._loadingPreferences.set(true);
    return this.http.get<MatchingPreferences>(`${this.apiUrl}/preferences`).pipe(
      tap((preferences) => this._preferences.set(preferences)),
      finalize(() => this._loadingPreferences.set(false)),
    );
  }

  savePreferences(input: MatchingPreferencesInput): Observable<MatchingPreferences> {
    this._savingPreferences.set(true);
    return this.http.put<MatchingPreferences>(`${this.apiUrl}/preferences`, input).pipe(
      tap((preferences) => this._preferences.set(preferences)),
      finalize(() => this._savingPreferences.set(false)),
    );
  }

  findMatches(input?: MatchingPreferencesInput): Observable<MatchingResponse> {
    this._loadingResults.set(true);
    return this.http
      .post<MatchingResponse>(this.apiUrl, input ?? {})
      .pipe(
        tap((results) => this._results.set(results)),
        finalize(() => this._loadingResults.set(false)),
      );
  }
}
