import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Specialty } from '../models/reference-data.model';

@Injectable({ providedIn: 'root' })
export class SpecialtyService {
  private readonly http = inject(HttpClient);
  private readonly _specialties = signal<Specialty[]>([]);

  readonly specialties = this._specialties.asReadonly();

  list(): Observable<Specialty[]> {
    return this.http.get<Specialty[]>(`${environment.apiUrl}/specialties`).pipe(
      tap((specialties) => this._specialties.set(specialties)),
    );
  }
}
