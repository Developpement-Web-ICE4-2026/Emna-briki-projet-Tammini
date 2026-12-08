import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Concern,
  ConcernCategory,
  ConcernCategoryInput,
  ConcernCategoryWithConcerns,
  ConcernInput,
} from '../models/reference-data.model';

@Injectable({ providedIn: 'root' })
export class ConcernService {
  private readonly http = inject(HttpClient);
  private readonly _concerns = signal<Concern[]>([]);
  private readonly _categories = signal<ConcernCategory[]>([]);

  readonly concerns = this._concerns.asReadonly();
  readonly categories = this._categories.asReadonly();

  list(filters: { search?: string; categoryId?: string } = {}): Observable<Concern[]> {
    const params = new URLSearchParams();
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    if (filters.categoryId) params.set('categoryId', filters.categoryId);
    const queryString = params.toString();
    const query = queryString ? `?${queryString}` : '';
    return this.http.get<Concern[]>(`${environment.apiUrl}/concerns${query}`).pipe(
      tap((concerns) => this._concerns.set(concerns)),
    );
  }

  getById(id: string): Observable<Concern> {
    return this.http.get<Concern>(`${environment.apiUrl}/concerns/${id}`);
  }

  create(input: ConcernInput): Observable<Concern> {
    return this.http.post<Concern>(`${environment.apiUrl}/concerns`, input).pipe(
      tap((concern) => this.updateConcerns((items) => [...items, concern])),
    );
  }

  update(id: string, input: Partial<ConcernInput>): Observable<Concern> {
    return this.http.put<Concern>(`${environment.apiUrl}/concerns/${id}`, input).pipe(
      tap((concern) =>
        this.updateConcerns((items) => items.map((item) => (item.id === id ? concern : item))),
      ),
    );
  }

  replaceSpecialties(id: string, specialtyIds: string[]): Observable<Concern> {
    return this.http
      .put<Concern>(`${environment.apiUrl}/concerns/${id}/specialties`, { specialtyIds })
      .pipe(
        tap((concern) =>
          this.updateConcerns((items) => items.map((item) => (item.id === id ? concern : item))),
        ),
      );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/concerns/${id}`).pipe(
      tap(() => this.updateConcerns((items) => items.filter((item) => item.id !== id))),
    );
  }

  listCategories(search = ''): Observable<ConcernCategory[]> {
    const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    return this.http
      .get<ConcernCategory[]>(`${environment.apiUrl}/concern-categories${query}`)
      .pipe(tap((categories) => this._categories.set(categories)));
  }

  getCategoryById(id: string): Observable<ConcernCategoryWithConcerns> {
    return this.http.get<ConcernCategoryWithConcerns>(
      `${environment.apiUrl}/concern-categories/${id}`,
    );
  }

  createCategory(input: ConcernCategoryInput): Observable<ConcernCategory> {
    return this.http
      .post<ConcernCategory>(`${environment.apiUrl}/concern-categories`, input)
      .pipe(tap((category) => this.updateCategories((items) => [...items, category])));
  }

  updateCategory(id: string, input: Partial<ConcernCategoryInput>): Observable<ConcernCategory> {
    return this.http
      .put<ConcernCategory>(`${environment.apiUrl}/concern-categories/${id}`, input)
      .pipe(
        tap((category) =>
          this.updateCategories((items) =>
            items.map((item) => (item.id === id ? category : item)),
          ),
        ),
      );
  }

  deleteCategory(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/concern-categories/${id}`).pipe(
      tap(() => this.updateCategories((items) => items.filter((item) => item.id !== id))),
    );
  }

  private updateConcerns(update: (items: Concern[]) => Concern[]): void {
    this._concerns.set(
      update(this._concerns()).sort((left, right) => left.name.localeCompare(right.name)),
    );
  }

  private updateCategories(update: (items: ConcernCategory[]) => ConcernCategory[]): void {
    this._categories.set(
      update(this._categories()).sort((left, right) => left.name.localeCompare(right.name)),
    );
  }
}
