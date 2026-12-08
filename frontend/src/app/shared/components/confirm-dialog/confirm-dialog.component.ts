import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <div class="fixed inset-0 z-50 grid place-items-center bg-ink/45 p-4" role="presentation">
      <section
        class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="title()"
      >
        <h2 class="font-serif text-2xl font-medium text-ink">{{ title() }}</h2>
        <p class="mt-3 leading-6 text-ink/75">{{ message() }}</p>
        <div class="mt-6 flex justify-end gap-3">
          <button
            class="rounded-xl border border-ink/20 px-4 py-2 font-medium text-ink hover:bg-beige/30"
            type="button"
            (click)="cancelled.emit()"
          >
            Annuler
          </button>
          <button
            class="rounded-xl bg-ink px-4 py-2 font-medium text-white hover:bg-ink/85"
            type="button"
            (click)="confirmed.emit()"
          >
            Confirmer
          </button>
        </div>
      </section>
    </div>
  `,
})
export class ConfirmDialogComponent {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
