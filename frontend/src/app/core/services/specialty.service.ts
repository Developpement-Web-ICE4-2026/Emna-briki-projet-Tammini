import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Specialty, SpecialtyInput } from '../models/reference-data.model';

@Injectable({ providedIn: 'root' })
export class SpecialtyService {
  private readonly http = inject(HttpClient);
  private readonly _specialties = signal<Specialty[]>([]);

  readonly specialties = this._specialties.asReadonly();

  list(search = ''): Observable<Specialty[]> {
    const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    return this.http.get<Specialty[]>(`${environment.apiUrl}/specialties${query}`).pipe(
      tap((specialties) => this._specialties.set(specialties)),
    );
  }

  getById(id: string): Observable<Specialty> {
    return this.http.get<Specialty>(`${environment.apiUrl}/specialties/${id}`);
  }

  create(input: SpecialtyInput): Observable<Specialty> {
    return this.http.post<Specialty>(`${environment.apiUrl}/specialties`, input).pipe(
      tap((specialty) => this.updateList((items) => [...items, specialty])),
    );
  }

  update(id: string, input: Partial<SpecialtyInput>): Observable<Specialty> {
    return this.http.put<Specialty>(`${environment.apiUrl}/specialties/${id}`, input).pipe(
      tap((specialty) =>
        this.updateList((items) => items.map((item) => (item.id === id ? specialty : item))),
      ),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/specialties/${id}`).pipe(
      tap(() => this.updateList((items) => items.filter((item) => item.id !== id))),
    );
  }

  private updateList(update: (items: Specialty[]) => Specialty[]): void {
    this._specialties.set(
      update(this._specialties()).sort((left, right) => left.name.localeCompare(right.name)),
    );
  }
}
