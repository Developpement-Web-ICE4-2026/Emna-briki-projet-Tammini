import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, finalize, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  PsychologistOwnProfile,
  PsychologistProfileUpdate,
} from '../models/psychologist.model';

@Injectable({ providedIn: 'root' })
export class PsychologistProfileService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly _profile = signal<PsychologistOwnProfile | null>(null);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);
  private readonly _submitting = signal(false);

  readonly profile = this._profile.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly submitting = this._submitting.asReadonly();

  load(): Observable<PsychologistOwnProfile> {
    this._loading.set(true);
    return this.http
      .get<PsychologistOwnProfile>(`${this.apiUrl}/psychologists/me`)
      .pipe(
        tap((profile) => this._profile.set(profile)),
        finalize(() => this._loading.set(false)),
      );
  }

  save(input: PsychologistProfileUpdate): Observable<PsychologistOwnProfile> {
    this._saving.set(true);
    return this.http
      .put<PsychologistOwnProfile>(`${this.apiUrl}/psychologists/me`, input)
      .pipe(
        tap((profile) => this._profile.set(profile)),
        finalize(() => this._saving.set(false)),
      );
  }

  submit(): Observable<PsychologistOwnProfile> {
    this._submitting.set(true);
    return this.http
      .patch<PsychologistOwnProfile>(`${this.apiUrl}/psychologists/me/submit`, {})
      .pipe(
        tap((profile) => this._profile.set(profile)),
        finalize(() => this._submitting.set(false)),
      );
  }
}
