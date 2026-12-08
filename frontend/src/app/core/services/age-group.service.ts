import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AgeGroup } from '../models/reference-data.model';

@Injectable({ providedIn: 'root' })
export class AgeGroupService {
  private readonly http = inject(HttpClient);
  private readonly _ageGroups = signal<AgeGroup[]>([]);

  readonly ageGroups = this._ageGroups.asReadonly();

  list(): Observable<AgeGroup[]> {
    return this.http.get<AgeGroup[]>(`${environment.apiUrl}/age-groups`).pipe(
      tap((ageGroups) => this._ageGroups.set(ageGroups)),
    );
  }
}
