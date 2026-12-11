import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { EMPTY, Observable, catchError, finalize, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminStatistics } from '../models/admin-statistics.model';
import { apiErrorMessage } from '../../shared/utils/api-error-message';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/admin/statistics`;
  private readonly _statistics = signal<AdminStatistics | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly statistics = this._statistics.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  getStatistics(): Observable<AdminStatistics> {
    this._loading.set(true);
    this._error.set(null);

    return this.http.get<AdminStatistics>(this.apiUrl).pipe(
      tap((statistics) => this._statistics.set(statistics)),
      catchError((error: unknown) => {
        this._error.set(apiErrorMessage(error, 'Impossible de charger les statistiques.'));
        return EMPTY;
      }),
      finalize(() => this._loading.set(false)),
    );
  }
}
