import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Concern,
  ConcernCategory,
  ConcernInput,
  ConcernSpecialtiesInput,
} from '../models/reference-data.model';

@Injectable({ providedIn: 'root' })
export class ConcernService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;
  private readonly _categories = signal<ConcernCategory[]>([]);
  private readonly _concerns = signal<Concern[]>([]);

  readonly categories = this._categories.asReadonly();
  readonly concerns = this._concerns.asReadonly();

  list(filters: { search?: string; categoryId?: string } = {}): Observable<Concern[]> {
    return this.listConcerns(filters.search ?? '', filters.categoryId);
  }

  listCategories(search = ''): Observable<ConcernCategory[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http
      .get<ConcernCategory[]>(`${this.apiUrl}/concern-categories`, { params })
      .pipe(tap((categories) => this._categories.set(categories)));
  }

  getCategory(id: string): Observable<ConcernCategory> {
    return this.http.get<ConcernCategory>(`${this.apiUrl}/concern-categories/${id}`);
  }

  createCategory(input: { name: string }): Observable<ConcernCategory> {
    return this.http
      .post<ConcernCategory>(`${this.apiUrl}/concern-categories`, input)
      .pipe(
        tap((category) =>
          this._categories.update((items) => this.sortCategories([...items, category])),
        ),
      );
  }

  updateCategory(id: string, input: { name: string }): Observable<ConcernCategory> {
    return this.http
      .put<ConcernCategory>(`${this.apiUrl}/concern-categories/${id}`, input)
      .pipe(
        tap((category) =>
          this._categories.update((items) =>
            this.sortCategories(
              items.map((item) =>
                item.id === id ? { ...item, ...category } : item,
              ),
            ),
          ),
        ),
      );
  }

  deleteCategory(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/concern-categories/${id}`)
      .pipe(tap(() => this._categories.update((items) => items.filter((item) => item.id !== id))));
  }

  listConcerns(search = '', categoryId?: string): Observable<Concern[]> {
    let params = new HttpParams();
    if (search) {
      params = params.set('search', search);
    }
    if (categoryId) {
      params = params.set('categoryId', categoryId);
    }
    return this.http
      .get<Concern[]>(`${this.apiUrl}/concerns`, { params })
      .pipe(tap((concerns) => this._concerns.set(concerns)));
  }

  clearConcerns(): void {
    this._concerns.set([]);
  }

  getConcern(id: string): Observable<Concern> {
    return this.http.get<Concern>(`${this.apiUrl}/concerns/${id}`);
  }

  createConcern(input: ConcernInput): Observable<Concern> {
    return this.http.post<Concern>(`${this.apiUrl}/concerns`, input).pipe(
      tap((concern) =>
        this._concerns.update((items) => this.sortConcerns([...items, concern])),
      ),
    );
  }

  updateConcern(id: string, input: Partial<ConcernInput>): Observable<Concern> {
    return this.http.put<Concern>(`${this.apiUrl}/concerns/${id}`, input).pipe(
      tap((concern) =>
        this._concerns.update((items) =>
          this.sortConcerns(items.map((item) => (item.id === id ? concern : item))),
        ),
      ),
    );
  }

  replaceSpecialties(
    id: string,
    input: ConcernSpecialtiesInput,
  ): Observable<Concern> {
    return this.http
      .put<Concern>(`${this.apiUrl}/concerns/${id}/specialties`, input)
      .pipe(
        tap((concern) =>
          this._concerns.update((items) =>
            this.sortConcerns(items.map((item) => (item.id === id ? concern : item))),
          ),
        ),
      );
  }

  deleteConcern(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/concerns/${id}`)
      .pipe(tap(() => this._concerns.update((items) => items.filter((item) => item.id !== id))));
  }

  private sortCategories(items: ConcernCategory[]): ConcernCategory[] {
    return [...items].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }

  private sortConcerns(items: Concern[]): Concern[] {
    return [...items].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }
}
