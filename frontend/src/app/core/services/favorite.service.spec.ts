import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { FavoriteItem } from '../models/favorite.model';
import { AuthService } from './auth.service';
import { FavoriteService } from './favorite.service';

describe('FavoriteService', () => {
  let service: FavoriteService;
  let http: HttpTestingController;

  const user = signal({
    id: 'patient-1',
    role: 'PATIENT',
  });
  const authenticated = signal(true);
  const favorite: FavoriteItem = {
    id: 'psychologist-1',
    firstName: 'Nour',
    lastName: 'Ben Ali',
    photoUrl: null,
    city: 'Tunis',
    consultationPrice: 70,
    experienceYears: 5,
    languages: ['FR'],
    specialties: [{ id: 'specialty-1', name: 'Psychologie clinique' }],
    concerns: [],
    averageRating: null,
    reviewCount: 0,
    isFavorite: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: AuthService,
          useValue: {
            currentUser: user.asReadonly(),
            isAuthenticated: computed(() => authenticated()),
          },
        },
      ],
    });
    service = TestBed.inject(FavoriteService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads favorite ids and list data for the signed-in patient', () => {
    service.loadFavorites().subscribe();

    const request = http.expectOne(`${environment.apiUrl}/favorites`);
    expect(request.request.method).toBe('GET');
    expect(service.loading()).toBe(true);

    request.flush([favorite]);

    expect(service.items()).toEqual([favorite]);
    expect(service.isFavorite(favorite.id)).toBe(true);
    expect(service.loaded()).toBe(true);
    expect(service.loading()).toBe(false);
  });

  it('restores a favorite and its card when an optimistic removal fails', () => {
    service.loadFavorites().subscribe();
    http.expectOne(`${environment.apiUrl}/favorites`).flush([favorite]);

    let requestError: unknown;
    service.toggle(favorite.id).subscribe({
      error: (error: unknown) => {
        requestError = error;
      },
    });

    expect(service.isFavorite(favorite.id)).toBe(false);
    expect(service.items()).toEqual([]);
    http
      .expectOne(`${environment.apiUrl}/favorites/${favorite.id}`)
      .flush({ message: 'Erreur' }, { status: 500, statusText: 'Server Error' });

    expect(requestError).toBeTruthy();
    expect(service.isFavorite(favorite.id)).toBe(true);
    expect(service.items()).toEqual([favorite]);
    expect(service.savingIds().has(favorite.id)).toBe(false);
  });
});
