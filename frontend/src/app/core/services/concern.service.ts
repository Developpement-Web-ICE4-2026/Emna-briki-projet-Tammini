import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Concern } from '../models/reference-data.model';

@Injectable({ providedIn: 'root' })
export class ConcernService {
  private readonly http = inject(HttpClient);
  private readonly _concerns = signal<Concern[]>([]);

  readonly concerns = this._concerns.asReadonly();

  list(): Observable<Concern[]> {
    return this.http.get<Concern[]>(`${environment.apiUrl}/concerns`).pipe(
      tap((concerns) => this._concerns.set(concerns)),
    );
  }
}
