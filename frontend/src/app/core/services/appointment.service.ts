import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, finalize, tap } from 'rxjs';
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
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        params = params.set(key, String(value));
      }
    }

    this._loading.set(true);
    return this.http.get<AppointmentPage>(this.apiUrl, { params }).pipe(
      tap((page) => {
        this._items.set(page.items);
        this._total.set(page.total);
      }),
      finalize(() => this._loading.set(false)),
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
