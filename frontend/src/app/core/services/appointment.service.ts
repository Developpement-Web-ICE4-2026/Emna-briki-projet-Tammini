import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { EMPTY, expand, forkJoin, map, Observable, finalize, reduce, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Appointment,
  AppointmentPage,
  AppointmentQuery,
  AppointmentStatus,
} from '../models/appointment.model';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/appointments`;
  private readonly _items = signal<Appointment[]>([]);
  private readonly _total = signal(0);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);

  readonly items = this._items.asReadonly();
  readonly total = this._total.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving = this._saving.asReadonly();

  list(query: AppointmentQuery = {}): Observable<AppointmentPage> {
    this._loading.set(true);
    return this.requestList(query).pipe(
      tap((page) => {
        this._items.set(page.items);
        this._total.set(page.total);
      }),
      finalize(() => this._loading.set(false)),
    );
  }

  listAcrossScopes(limit = 30): Observable<Appointment[]> {
    this._loading.set(true);
    return forkJoin({
      upcoming: this.requestAllScopePages('upcoming', limit),
      past: this.requestAllScopePages('past', limit),
    }).pipe(
      map(({ upcoming, past }) =>
        [...upcoming, ...past].sort(
          (a, b) => b.appointmentDate.localeCompare(a.appointmentDate),
        ),
      ),
      tap((items) => {
        this._items.set(items);
        this._total.set(items.length);
      }),
      finalize(() => this._loading.set(false)),
    );
  }

  private requestList(query: AppointmentQuery): Observable<AppointmentPage> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<AppointmentPage>(this.apiUrl, { params });
  }

  private requestAllScopePages(
    scope: 'upcoming' | 'past',
    limit: number,
  ): Observable<Appointment[]> {
    return this.requestList({ scope, page: 1, limit }).pipe(
      expand((page) =>
        page.page < page.totalPages
          ? this.requestList({ scope, page: page.page + 1, limit })
          : EMPTY,
      ),
      map((page) => page.items),
      reduce((items, pageItems) => [...items, ...pageItems], [] as Appointment[]),
    );
  }

  getById(id: string): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.apiUrl}/${id}`);
  }

  book(availabilityId: string): Observable<Appointment> {
    this._saving.set(true);
    return this.http.post<Appointment>(this.apiUrl, { availabilityId }).pipe(
      tap((appointment) => {
        this._items.update((items) => [appointment, ...items]);
        this._total.update((total) => total + 1);
      }),
      finalize(() => this._saving.set(false)),
    );
  }

  updateStatus(id: string, status: AppointmentStatus): Observable<Appointment> {
    this._saving.set(true);
    return this.http.patch<Appointment>(`${this.apiUrl}/${id}/status`, { status }).pipe(
      tap((updated) =>
        this._items.update((items) =>
          items.map((item) => (item.id === id ? updated : item)),
        ),
      ),
      finalize(() => this._saving.set(false)),
    );
  }
}
