import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, finalize, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  PsychologistOwnProfile,
  VerificationDecision,
  VerificationListItem,
  VerificationStatus,
} from '../models/psychologist.model';

@Injectable({ providedIn: 'root' })
export class AdminVerificationService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly _items = signal<VerificationListItem[]>([]);
  private readonly _detail = signal<PsychologistOwnProfile | null>(null);
  private readonly _pendingCount = signal(0);
  private readonly _loading = signal(false);
  private readonly _detailLoading = signal(false);
  private readonly _saving = signal(false);

  readonly items = this._items.asReadonly();
  readonly detail = this._detail.asReadonly();
  readonly pendingCount = this._pendingCount.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly detailLoading = this._detailLoading.asReadonly();
  readonly saving = this._saving.asReadonly();

  list(status: VerificationStatus): Observable<VerificationListItem[]> {
    this._loading.set(true);
    const params = new HttpParams().set('status', status);
    return this.http
      .get<VerificationListItem[]>(`${this.apiUrl}/admin/verifications`, { params })
      .pipe(
        tap((items) => {
          this._items.set(items);
          if (status === 'EN_ATTENTE') this._pendingCount.set(items.length);
        }),
        finalize(() => this._loading.set(false)),
      );
  }

  getById(id: string): Observable<PsychologistOwnProfile> {
    this._detail.set(null);
    this._detailLoading.set(true);
    return this.http
      .get<PsychologistOwnProfile>(`${this.apiUrl}/admin/verifications/${id}`)
      .pipe(
        tap((profile) => this._detail.set(profile)),
        finalize(() => this._detailLoading.set(false)),
      );
  }

  clearDetail(): void {
    this._detail.set(null);
  }

  decide(id: string, decision: VerificationDecision): Observable<PsychologistOwnProfile> {
    this._saving.set(true);
    return this.http
      .put<PsychologistOwnProfile>(`${this.apiUrl}/admin/verifications/${id}`, decision)
      .pipe(
        tap((profile) => this._detail.set(profile)),
        finalize(() => this._saving.set(false)),
      );
  }

  refreshPendingCount(): Observable<number> {
    const params = new HttpParams().set('status', 'EN_ATTENTE');
    return this.http
      .get<VerificationListItem[]>(`${this.apiUrl}/admin/verifications`, { params })
      .pipe(
        map((items) => items.length),
        tap((count) => this._pendingCount.set(count)),
      );
  }
}
