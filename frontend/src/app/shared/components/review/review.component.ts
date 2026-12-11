import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Review } from '../../../core/models/review.model';
import { ReviewService } from '../../../core/services/review.service';
import { apiErrorMessage } from '../../utils/api-error-message';
import { StarRatingComponent } from '../star-rating/star-rating.component';

@Component({
  selector: 'app-review',
  imports: [ReactiveFormsModule, StarRatingComponent],
  template: `
    <form
      class="mt-4 space-y-4 rounded-xl border border-ink/10 bg-[#F7F2EA] p-4 sm:p-5"
      [formGroup]="form"
      (ngSubmit)="submit()"
    >
      <fieldset>
        <legend class="text-sm font-semibold text-ink">Votre note</legend>
        <app-star-rating
          class="mt-2 block"
          [value]="ratingControl.value ?? 0"
          [interactive]="true"
          (valueChange)="ratingControl.setValue($event)"
        />
        @if (ratingControl.touched && ratingControl.invalid) {
          <p class="mt-1 text-sm text-red-700" role="alert">Choisissez une note de 1 à 5.</p>
        }
      </fieldset>

      <div>
        <label
          class="mb-1.5 block text-sm font-semibold text-ink"
          [for]="'review-comment-' + appointmentId()"
        >
          Commentaire <span class="font-normal text-ink/60">(facultatif)</span>
        </label>
        <textarea
          [id]="'review-comment-' + appointmentId()"
          class="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          formControlName="comment"
          rows="4"
          maxlength="500"
          [attr.aria-describedby]="'review-comment-count-' + appointmentId()"
          [attr.aria-invalid]="commentControl.invalid && commentControl.touched"
        ></textarea>
        <p [id]="'review-comment-count-' + appointmentId()" class="mt-1 text-right text-xs text-ink/60">
          {{ commentControl.value.length }} / 500
        </p>
        @if (commentControl.touched && commentControl.invalid) {
          <p class="mt-1 text-sm text-red-700" role="alert">Le commentaire ne peut pas dépasser 500 caractères.</p>
        }
      </div>

      @if (error()) {
        <p class="rounded-lg border border-blush bg-blush/30 px-3 py-2 text-sm text-ink" role="alert">
          {{ error() }}
        </p>
      }

      <div class="flex flex-wrap gap-2">
        <button
          class="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-ink hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
          type="submit"
          [disabled]="reviews.saving()"
        >
          {{ reviews.saving() ? 'Publication…' : 'Publier mon avis' }}
        </button>
        <button
          class="rounded-xl border border-ink/20 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          type="button"
          (click)="cancelled.emit()"
        >Annuler</button>
      </div>
    </form>
  `,
})
export class ReviewComponent {
  readonly appointmentId = input.required<string>();
  readonly submitted = output<Review>();
  readonly cancelled = output<void>();
  readonly reviews = inject(ReviewService);
  private readonly destroyRef = inject(DestroyRef);
  readonly error = signal<string | null>(null);

  readonly form = new FormGroup({
    rating: new FormControl<number | null>(null, Validators.required),
    comment: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(500)],
    }),
  });

  get ratingControl(): FormControl<number | null> {
    return this.form.controls.rating;
  }

  get commentControl(): FormControl<string> {
    return this.form.controls.comment;
  }

  submit(): void {
    if (this.reviews.saving()) return;
    this.error.set(null);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const rating = this.ratingControl.value;
    if (rating === null) return;
    const comment = this.commentControl.value.trim();
    this.reviews
      .create({
        appointmentId: this.appointmentId(),
        rating,
        ...(comment ? { comment } : {}),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (review) => this.submitted.emit(review),
        error: (error: unknown) =>
          this.error.set(apiErrorMessage(error, 'Impossible de publier votre avis. Réessayez.')),
      });
  }
}
