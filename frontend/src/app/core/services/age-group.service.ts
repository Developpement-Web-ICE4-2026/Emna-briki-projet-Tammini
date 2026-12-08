import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AgeGroup, AgeGroupInput } from '../models/reference-data.model';

@Injectable({ providedIn: 'root' })
export class AgeGroupService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/age-groups`;
  private readonly _ageGroups = signal<AgeGroup[]>([]);

  readonly ageGroups = this._ageGroups.asReadonly();

  list(search = ''): Observable<AgeGroup[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http
      .get<AgeGroup[]>(this.apiUrl, { params })
      .pipe(tap((ageGroups) => this._ageGroups.set(ageGroups)));
  }

  getById(id: string): Observable<AgeGroup> {
    return this.http.get<AgeGroup>(`${this.apiUrl}/${id}`);
  }

  create(input: AgeGroupInput): Observable<AgeGroup> {
    return this.http.post<AgeGroup>(this.apiUrl, input).pipe(
      tap((ageGroup) =>
        this._ageGroups.update((items) => this.sortByName([...items, ageGroup])),
      ),
    );
  }

  update(id: string, input: Partial<AgeGroupInput>): Observable<AgeGroup> {
    return this.http.put<AgeGroup>(`${this.apiUrl}/${id}`, input).pipe(
      tap((ageGroup) =>
        this._ageGroups.update((items) =>
          this.sortByName(items.map((item) => (item.id === id ? ageGroup : item))),
        ),
      ),
    );
  }

  delete(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/${id}`)
      .pipe(tap(() => this._ageGroups.update((items) => items.filter((item) => item.id !== id))));
  }

  private sortByName(items: AgeGroup[]): AgeGroup[] {
    return [...items].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }
}
