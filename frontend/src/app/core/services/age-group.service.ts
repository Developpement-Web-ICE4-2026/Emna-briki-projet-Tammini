import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AgeGroup, AgeGroupInput } from '../models/reference-data.model';

@Injectable({ providedIn: 'root' })
export class AgeGroupService {
  private readonly http = inject(HttpClient);
  private readonly _ageGroups = signal<AgeGroup[]>([]);

  readonly ageGroups = this._ageGroups.asReadonly();

  list(search = ''): Observable<AgeGroup[]> {
    const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    return this.http.get<AgeGroup[]>(`${environment.apiUrl}/age-groups${query}`).pipe(
      tap((ageGroups) => this._ageGroups.set(ageGroups)),
    );
  }

  getById(id: string): Observable<AgeGroup> {
    return this.http.get<AgeGroup>(`${environment.apiUrl}/age-groups/${id}`);
  }

  create(input: AgeGroupInput): Observable<AgeGroup> {
    return this.http.post<AgeGroup>(`${environment.apiUrl}/age-groups`, input).pipe(
      tap((ageGroup) => this.updateList((items) => [...items, ageGroup])),
    );
  }

  update(id: string, input: Partial<AgeGroupInput>): Observable<AgeGroup> {
    return this.http.put<AgeGroup>(`${environment.apiUrl}/age-groups/${id}`, input).pipe(
      tap((ageGroup) =>
        this.updateList((items) => items.map((item) => (item.id === id ? ageGroup : item))),
      ),
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/age-groups/${id}`).pipe(
      tap(() => this.updateList((items) => items.filter((item) => item.id !== id))),
    );
  }

  private updateList(update: (items: AgeGroup[]) => AgeGroup[]): void {
    this._ageGroups.set(
      update(this._ageGroups()).sort((left, right) => left.name.localeCompare(right.name)),
    );
  }
}
