import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { Review } from '../../../core/models/review.model';
import { ReviewService } from '../../../core/services/review.service';
import { ReviewComponent } from './review.component';

describe('ReviewComponent', () => {
  let fixture: ComponentFixture<ReviewComponent>;
  let component: ReviewComponent;
  let createReview: ReturnType<typeof vi.fn>;
  const review: Review = {
    id: 'review-1',
    appointmentId: 'clx8k2j0a0000abcd1234efgh',
    rating: 4,
    comment: 'Bonne expérience.',
    isHidden: false,
    createdAt: '2026-01-01T00:00:00.000Z',
  };

  beforeEach(async () => {
    createReview = vi.fn().mockReturnValue(of(review));
    await TestBed.configureTestingModule({
      imports: [ReviewComponent],
      providers: [
        {
          provide: ReviewService,
          useValue: { saving: signal(false), create: createReview },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ReviewComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('appointmentId', review.appointmentId);
    fixture.detectChanges();
  });

  it('requires a rating before sending an avis', () => {
    component.submit();

    expect(createReview).not.toHaveBeenCalled();
    expect(component.form.controls.rating.invalid).toBe(true);
  });

  it('limits comments to 500 characters', () => {
    component.form.controls.comment.setValue('x'.repeat(501));
    component.form.controls.rating.setValue(3);
    component.submit();
    fixture.detectChanges();

    expect(component.form.controls.comment.invalid).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('501 / 500');
    expect(fixture.nativeElement.textContent).toContain(
      'Le commentaire ne peut pas dépasser 500 caractères.',
    );
    expect(createReview).not.toHaveBeenCalled();
  });

  it('sends the rating and a trimmed optional comment', () => {
    const submitted = vi.fn();
    component.submitted.subscribe(submitted);
    component.form.controls.rating.setValue(4);
    component.form.controls.comment.setValue('  Bonne expérience.  ');

    component.submit();

    expect(createReview).toHaveBeenCalledWith({
      appointmentId: review.appointmentId,
      rating: 4,
      comment: 'Bonne expérience.',
    });
    expect(submitted).toHaveBeenCalledWith(review);
  });
});
