import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { MyReview } from '../models/review.model';
import { ReviewService } from './review.service';

describe('ReviewService', () => {
  let service: ReviewService;
  let http: HttpTestingController;

  const review: MyReview = {
    id: 'clx8k2j0a0000abcd1234efgh',
    appointmentId: 'clx8k2j0a0000abcd1234efgh',
    rating: 4,
    comment: 'Merci pour votre écoute.',
    isHidden: false,
    createdAt: '2026-01-01T10:00:00.000Z',
    appointmentDate: '2025-12-20T10:00:00.000Z',
    appointmentStatus: 'COMPLETED',
    psychologist: {
      id: 'clx8k2j0a0000abcd1234efgh',
      firstName: 'Nour',
      lastName: 'Ben Ali',
      city: 'Tunis',
      photoUrl: null,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ReviewService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('removes a review from its signal after the API confirms deletion', () => {
    service.loadMine().subscribe();
    http.expectOne(`${environment.apiUrl}/reviews/mine`).flush([review]);

    service.deleteReview(review.id).subscribe();

    const request = http.expectOne(`${environment.apiUrl}/reviews/${review.id}`);
    expect(request.request.method).toBe('DELETE');
    expect(service.deletingIds().has(review.id)).toBe(true);

    request.flush(null, { status: 204, statusText: 'No Content' });

    expect(service.mine()).toEqual([]);
    expect(service.deletingIds().has(review.id)).toBe(false);
  });

  it('keeps the review in the list when deletion fails', () => {
    service.loadMine().subscribe();
    http.expectOne(`${environment.apiUrl}/reviews/mine`).flush([review]);

    let requestError: unknown;
    service.deleteReview(review.id).subscribe({
      error: (error: unknown) => {
        requestError = error;
      },
    });

    http
      .expectOne(`${environment.apiUrl}/reviews/${review.id}`)
      .flush({ message: 'Suppression refusée.' }, { status: 403, statusText: 'Forbidden' });

    expect(requestError).toBeTruthy();
    expect(service.mine()).toEqual([review]);
    expect(service.deletingIds().has(review.id)).toBe(false);
  });
});
