import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { MatchingPreferencesInput, MatchingResponse } from '../models/matching.model';
import { MatchingService } from './matching.service';

describe('MatchingService', () => {
  let service: MatchingService;
  let http: HttpTestingController;

  const preferences: MatchingPreferencesInput = {
    age: 28,
    concernIds: ['clx8k2j0a0000abcd1234efgh'],
    preferredLanguage: 'FR',
    city: 'Tunis',
    budgetMin: 50,
    budgetMax: 80,
    selectedAvailability: ['MORNING'],
  };
  const results: MatchingResponse = {
    items: [],
    total: 0,
    availabilityFilterApplied: false,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MatchingService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('saves preferences and updates its signal', () => {
    service.savePreferences(preferences).subscribe();

    const request = http.expectOne(`${environment.apiUrl}/matching/preferences`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(preferences);
    expect(service.savingPreferences()).toBe(true);

    request.flush({ ...preferences });

    expect(service.preferences()?.age).toBe(28);
    expect(service.savingPreferences()).toBe(false);
  });

  it('requests saved matches with an empty body and updates result state', () => {
    service.findMatches().subscribe();

    const request = http.expectOne(`${environment.apiUrl}/matching`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({});
    expect(service.loadingResults()).toBe(true);

    request.flush(results);

    expect(service.results()).toEqual(results);
    expect(service.loadingResults()).toBe(false);
  });
});
