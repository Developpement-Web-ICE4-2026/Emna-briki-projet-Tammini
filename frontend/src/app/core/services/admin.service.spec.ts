import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { AdminStatistics } from '../models/admin-statistics.model';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  let service: AdminService;
  let http: HttpTestingController;

  const statistics: AdminStatistics = {
    users: { total: 8, patients: 5, psychologists: 2, suspendedAccounts: 1 },
    psychologists: { pending: 1, verified: 1, refused: 0, toComplete: 0 },
    appointments: {
      total: 2,
      byStatus: {
        PENDING: 1,
        CONFIRMED: 0,
        REFUSED: 0,
        CANCELLED: 0,
        COMPLETED: 1,
        NO_SHOW: 0,
      },
    },
    reviews: { totalVisible: 1, totalHidden: 0, averageRating: 4.5 },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AdminService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads aggregate statistics and updates its signals', () => {
    service.getStatistics().subscribe();

    const request = http.expectOne(`${environment.apiUrl}/admin/statistics`);
    expect(request.request.method).toBe('GET');
    expect(service.loading()).toBe(true);

    request.flush(statistics);

    expect(service.statistics()).toEqual(statistics);
    expect(service.loading()).toBe(false);
    expect(service.error()).toBeNull();
  });

  it('exposes an error and clears loading when the request fails', () => {
    service.getStatistics().subscribe();

    http
      .expectOne(`${environment.apiUrl}/admin/statistics`)
      .flush({ message: 'Accès refusé.' }, { status: 403, statusText: 'Forbidden' });

    expect(service.statistics()).toBeNull();
    expect(service.loading()).toBe(false);
    expect(service.error()).toBe('Accès refusé.');
  });
});
