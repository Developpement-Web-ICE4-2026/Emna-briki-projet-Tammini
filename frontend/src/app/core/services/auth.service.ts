import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { map, Observable, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';
import { Role, User } from '../models/user.model';

const TOKEN_KEY = 'tammini_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = environment.apiUrl;
  private readonly _currentUser = signal<User | null>(null);
  private readonly _token = signal<string | null>(this.readToken());

  readonly currentUser = this._currentUser.asReadonly();
  readonly token = this._token.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this.token()?.trim()));
  readonly role = computed(() => this.currentUser()?.role ?? null);

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, request).pipe(
      map((response) => {
        const token = response.token?.trim();
        if (!token) {
          throw new Error('La réponse de connexion ne contient pas de jeton valide.');
        }
        return { ...response, token };
      }),
      tap(({ token, user }) => {
        this._token.set(token);
        this._currentUser.set(user);
        this.storeToken(token);
      }),
    );
  }

  registerPatient(request: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/auth/register/patient`, request);
  }

  registerPsychologist(request: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/auth/register/psychologist`, request);
  }

  loadCurrentUser(): Observable<User | null> {
    if (!this.token()) {
      return of(null);
    }

    return this.http
      .get<User>(`${this.apiUrl}/auth/me`)
      .pipe(tap((user) => this._currentUser.set(user)));
  }

  changePassword(request: {
    currentPassword: string;
    newPassword: string;
  }): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/auth/password`, request);
  }

  logout(): void {
    this._token.set(null);
    this._currentUser.set(null);

    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // The in-memory session is still cleared when browser storage is unavailable.
    }
  }

  redirectAfterLogin(returnUrl?: string): void {
    const rolePaths: Record<Role, string> = {
      PATIENT: '/patient/dashboard',
      PSYCHOLOGIST: '/psychologist/dashboard',
      ADMIN: '/admin/dashboard',
    };
    const role = this.role();
    const safeReturnUrl =
      returnUrl?.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : null;

    if (safeReturnUrl) {
      void this.router.navigateByUrl(safeReturnUrl);
    } else if (role) {
      void this.router.navigateByUrl(rolePaths[role]);
    }
  }

  private readToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY)?.trim() || null;
    } catch {
      return null;
    }
  }

  private storeToken(token: string): void {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Keep the session usable until the page is reloaded.
    }
  }
}
