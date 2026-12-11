import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthResponse } from '../models/auth.model';
import { User } from '../models/user.model';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  const user: User = {
    id: 'patient-1',
    firstName: 'Nour',
    lastName: 'Patient',
    email: 'nour@example.tn',
    role: 'PATIENT',
    status: 'ACTIVE',
    dateOfBirth: null,
    phone: null,
    city: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
  const response: AuthResponse = { token: 'test-token', user };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('stores the login token and current user', () => {
    service.login({ email: user.email, password: 'Password123' }).subscribe();

    const request = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(request.request.method).toBe('POST');
    request.flush(response);

    expect(service.token()).toBe('test-token');
    expect(service.currentUser()).toEqual(user);
    expect(localStorage.getItem('tammini_token')).toBe('test-token');
    expect(service.isAuthenticated()).toBe(true);
  });

  it('rejects a blank login token instead of marking the user authenticated', () => {
    let receivedError: unknown;
    service
      .login({ email: user.email, password: 'Password123' })
      .subscribe({ error: (error: unknown) => (receivedError = error) });

    http.expectOne(`${environment.apiUrl}/auth/login`).flush({ ...response, token: '   ' });

    expect(receivedError).toBeInstanceOf(Error);
    expect(service.isAuthenticated()).toBe(false);
    expect(service.currentUser()).toBeNull();
    expect(localStorage.getItem('tammini_token')).toBeNull();
  });

  it('clears the token and current user on logout', () => {
    service.login({ email: user.email, password: 'Password123' }).subscribe();
    http.expectOne(`${environment.apiUrl}/auth/login`).flush(response);

    service.logout();

    expect(service.token()).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(localStorage.getItem('tammini_token')).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
  });
});
