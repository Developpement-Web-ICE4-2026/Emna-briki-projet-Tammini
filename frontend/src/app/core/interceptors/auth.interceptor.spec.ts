import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('tammini_token', 'patient-test-token');
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    controller.verify();
    localStorage.clear();
  });

  it('adds the stored Bearer token to appointment API requests', () => {
    http.post(`${environment.apiUrl}/appointments`, { availabilityId: 'test-slot' }).subscribe();

    const request = controller.expectOne(`${environment.apiUrl}/appointments`);
    expect(request.request.headers.get('Authorization')).toBe('Bearer patient-test-token');
    request.flush({});
  });

  it('does not attach the API token to external requests', () => {
    http.get('https://example.com/resource').subscribe();

    const request = controller.expectOne('https://example.com/resource');
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({});
  });
});
