import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, finalize, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Availability,
  AvailabilityFilters,
  AvailabilityInput,
} from '../models/availability.model';

@Injectable({ providedIn: 'root' })
export class AvailabilityService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/availabilities`;
  private readonly _items = signal<Availability[]>([]);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);

  readonly items = this._items.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving = this._saving.asReadonly();

  listMine(filters: AvailabilityFilters = {}): Observable<Availability[]> {
    this._loading.set(true);
    return this.http
      .get<Availability[]>(`${this.apiUrl}/mine`, { params: this.toParams(filters) })
      .pipe(
        tap((items) => this._items.set(this.sort(items))),
        finalize(() => this._loading.set(false)),
      );
  }

  listPublic(filters: AvailabilityFilters = {}): Observable<Availability[]> {
    this._loading.set(true);
    return this.http
      .get<Availability[]>(this.apiUrl, { params: this.toParams(filters) })
      .pipe(
        tap((items) => this._items.set(this.sort(items))),
        finalize(() => this._loading.set(false)),
      );
  }

  getById(id: string): Observable<Availability> {
    return this.http.get<Availability>(`${this.apiUrl}/${id}`);
  }

  create(input: AvailabilityInput): Observable<Availability> {
    this._saving.set(true);
    return this.http.post<Availability>(this.apiUrl, input).pipe(
      tap((item) => this._items.update((items) => this.sort([...items, item]))),
      finalize(() => this._saving.set(false)),
    );
  }

  update(id: string, input: AvailabilityInput): Observable<Availability> {
    this._saving.set(true);
    return this.http.put<Availability>(`${this.apiUrl}/${id}`, input).pipe(
      tap((updated) =>
        this._items.update((items) =>
          this.sort(items.map((item) => (item.id === id ? updated : item))),
        ),
      ),
      finalize(() => this._saving.set(false)),
    );
  }

  delete(id: string): Observable<void> {
    this._saving.set(true);
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this._items.update((items) => items.filter((item) => item.id !== id))),
      finalize(() => this._saving.set(false)),
    );
  }

  private toParams(filters: AvailabilityFilters): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) params = params.set(key, value);
    }
    return params;
  }

  private sort(items: Availability[]): Availability[] {
    return [...items].sort((a, b) =>
      `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
    );
  }
}
