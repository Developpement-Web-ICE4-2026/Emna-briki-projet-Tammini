import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { EMPTY, Observable, catchError, finalize, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateReviewInput, MyReview, Review, ReviewPage } from '../models/review.model';
import { apiErrorMessage } from '../../shared/utils/api-error-message';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/reviews`;
  private readonly _mine = signal<MyReview[]>([]);
  private readonly _received = signal<ReviewPage | null>(null);
  private readonly _public = signal<ReviewPage | null>(null);
  private readonly _mineLoading = signal(false);
  private readonly _deletingIds = signal<ReadonlySet<string>>(new Set());
  private readonly _receivedLoading = signal(false);
  private readonly _publicLoading = signal(false);
  private readonly _saving = signal(false);
  private readonly _mineError = signal<string | null>(null);
  private readonly _receivedError = signal<string | null>(null);
  private readonly _publicError = signal<string | null>(null);

  readonly mine = this._mine.asReadonly();
  readonly received = this._received.asReadonly();
  readonly publicReviews = this._public.asReadonly();
  readonly mineLoading = this._mineLoading.asReadonly();
  readonly deletingIds = this._deletingIds.asReadonly();
  readonly receivedLoading = this._receivedLoading.asReadonly();
  readonly publicLoading = this._publicLoading.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly mineError = this._mineError.asReadonly();
  readonly receivedError = this._receivedError.asReadonly();
  readonly publicError = this._publicError.asReadonly();

  create(input: CreateReviewInput): Observable<Review> {
    this._saving.set(true);
    return this.http.post<Review>(this.apiUrl, input).pipe(
      finalize(() => this._saving.set(false)),
    );
  }

  deleteReview(id: string): Observable<void> {
    this._deletingIds.update((ids) => new Set([...ids, id]));
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this._mine.update((reviews) => reviews.filter((review) => review.id !== id))),
      finalize(() =>
        this._deletingIds.update((ids) => {
          const next = new Set(ids);
          next.delete(id);
          return next;
        }),
      ),
    );
  }

  loadMine(): Observable<MyReview[]> {
    this._mineLoading.set(true);
    this._mineError.set(null);
    this._mine.set([]);
    return this.http.get<MyReview[]>(`${this.apiUrl}/mine`).pipe(
      tap((reviews) => this._mine.set(reviews)),
      catchError((error: unknown) => {
        this._mineError.set(apiErrorMessage(error, 'Impossible de charger vos avis.'));
        return EMPTY;
      }),
      finalize(() => this._mineLoading.set(false)),
    );
  }

  loadReceived(page = 1, append = false): Observable<ReviewPage> {
    this._receivedLoading.set(true);
    this._receivedError.set(null);
    if (page === 1) this._received.set(null);
    return this.http
      .get<ReviewPage>(`${this.apiUrl}/received`, {
        params: new HttpParams().set('page', page).set('limit', 10),
      })
      .pipe(
        tap((response) => {
          const previous = this._received();
          this._received.set(
            append && previous
              ? { ...response, items: [...previous.items, ...response.items] }
              : response,
          );
        }),
        catchError((error: unknown) => {
          this._receivedError.set(apiErrorMessage(error, 'Impossible de charger les avis reçus.'));
          return EMPTY;
        }),
        finalize(() => this._receivedLoading.set(false)),
      );
  }

  loadForPsychologist(
    psychologistId: string,
    page = 1,
    append = false,
  ): Observable<ReviewPage> {
    this._publicLoading.set(true);
    this._publicError.set(null);
    if (page === 1) this._public.set(null);
    return this.http
      .get<ReviewPage>(`${environment.apiUrl}/psychologists/${psychologistId}/reviews`, {
        params: new HttpParams().set('page', page).set('limit', 10),
      })
      .pipe(
        tap((response) => {
          const previous = this._public();
          this._public.set(
            append && previous
              ? { ...response, items: [...previous.items, ...response.items] }
              : response,
          );
        }),
        catchError((error: unknown) => {
          this._publicError.set(apiErrorMessage(error, 'Impossible de charger les avis.'));
          return EMPTY;
        }),
        finalize(() => this._publicLoading.set(false)),
      );
  }
}
