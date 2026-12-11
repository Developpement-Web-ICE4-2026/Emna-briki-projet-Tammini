import {
  Component,
  ElementRef,
  QueryList,
  ViewChildren,
  input,
  output,
} from '@angular/core';

@Component({
  selector: 'app-star-rating',
  template: `
    @if (interactive()) {
      <div
        class="inline-flex items-center gap-1"
        role="radiogroup"
        aria-label="Votre note"
        aria-required="true"
      >
        @for (rating of ratings; track rating) {
          <button
            #ratingOption
            class="rounded-sm p-1 text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
            [class.text-ink/25]="rating > value()"
            [attr.aria-label]="rating + ' sur 5'"
            [attr.aria-checked]="rating === value()"
            [tabIndex]="rating === (value() || 1) ? 0 : -1"
            type="button"
            role="radio"
            (click)="select(rating)"
            (keydown)="onKeydown($event, rating)"
          >
            <svg aria-hidden="true" class="h-7 w-7" viewBox="0 0 24 24">
              <path
                d="m12 2.8 2.8 5.7 6.3.9-4.55 4.45 1.08 6.28L12 17.17l-5.63 2.96 1.08-6.28L2.9 9.4l6.3-.9L12 2.8Z"
                [attr.fill]="rating <= value() ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        }
      </div>
    } @else {
      <div class="inline-flex items-center gap-2" role="img" [attr.aria-label]="readOnlyLabel()">
        <span class="inline-flex items-center gap-0.5" aria-hidden="true">
          @for (rating of ratings; track rating) {
            <svg
              class="h-5 w-5"
              [class.text-primary]="rating <= value()"
              [class.text-ink/25]="rating > value()"
              viewBox="0 0 24 24"
            >
              <path
                d="m12 2.8 2.8 5.7 6.3.9-4.55 4.45 1.08 6.28L12 17.17l-5.63 2.96 1.08-6.28L2.9 9.4l6.3-.9L12 2.8Z"
                [attr.fill]="rating <= value() ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linejoin="round"
              />
            </svg>
          }
        </span>
        @if (count() !== null) {
          <span class="text-sm text-ink/70">{{ count() }} avis</span>
        }
      </div>
    }
  `,
})
export class StarRatingComponent {
  readonly value = input(0);
  readonly count = input<number | null>(null);
  readonly interactive = input(false);
  readonly valueChange = output<number>();
  readonly ratings = [1, 2, 3, 4, 5];

  @ViewChildren('ratingOption')
  private ratingOptions!: QueryList<ElementRef<HTMLButtonElement>>;

  readOnlyLabel(): string {
    const count = this.count();
    return count === null
      ? `Note : ${this.value()} sur 5`
      : `Note moyenne : ${this.value()} sur 5, ${count} avis`;
  }

  select(rating: number): void {
    this.valueChange.emit(rating);
  }

  onKeydown(event: KeyboardEvent, currentRating: number): void {
    let nextRating = currentRating;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      nextRating = Math.min(5, currentRating + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      nextRating = Math.max(1, currentRating - 1);
    } else if (event.key === 'Home') {
      nextRating = 1;
    } else if (event.key === 'End') {
      nextRating = 5;
    } else {
      return;
    }

    event.preventDefault();
    this.select(nextRating);
    this.ratingOptions.get(nextRating - 1)?.nativeElement.focus();
  }
}
