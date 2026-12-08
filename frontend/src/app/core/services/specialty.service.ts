import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Specialty, SpecialtyInput } from '../models/reference-data.model';

@Injectable({ providedIn: 'root' })
export class SpecialtyService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/specialties`;
  private readonly _specialties = signal<Specialty[]>([]);

  readonly specialties = this._specialties.asReadonly();

  list(search = ''): Observable<Specialty[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http
      .get<Specialty[]>(this.apiUrl, { params })
      .pipe(tap((specialties) => this._specialties.set(specialties)));
  }

  getById(id: string): Observable<Specialty> {
    return this.http.get<Specialty>(`${this.apiUrl}/${id}`);
  }

  create(input: SpecialtyInput): Observable<Specialty> {
    return this.http.post<Specialty>(this.apiUrl, input).pipe(
      tap((specialty) =>
        this._specialties.update((items) => this.sortByName([...items, specialty])),
      ),
    );
  }

  update(id: string, input: Partial<SpecialtyInput>): Observable<Specialty> {
    return this.http.put<Specialty>(`${this.apiUrl}/${id}`, input).pipe(
      tap((specialty) =>
        this._specialties.update((items) =>
          this.sortByName(items.map((item) => (item.id === id ? specialty : item))),
        ),
      ),
    );
  }

  delete(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/${id}`)
      .pipe(tap(() => this._specialties.update((items) => items.filter((item) => item.id !== id))));
  }

  private sortByName(items: Specialty[]): Specialty[] {
    return [...items].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }
}
