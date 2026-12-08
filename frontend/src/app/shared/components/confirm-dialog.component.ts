import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <div class="fixed inset-0 z-[60] flex items-center justify-center bg-ink/45 p-4">
      <section
        class="w-full max-w-md rounded-2xl bg-[#F7F2EA] p-6 shadow-xl sm:p-8"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
      >
        <h2 id="confirm-dialog-title" class="font-serif text-3xl font-medium text-ink">
          {{ title() }}
        </h2>
        <p id="confirm-dialog-message" class="mt-3 leading-7 text-ink/75">
          {{ message() }}
        </p>
        <div class="mt-7 flex flex-wrap justify-end gap-3">
          <button
            class="rounded-xl border border-ink/25 px-4 py-2.5 font-semibold text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            type="button"
            (click)="cancelled.emit()"
          >
            Annuler
          </button>
          <button
            class="rounded-xl bg-ink px-4 py-2.5 font-semibold text-white hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            type="button"
            (click)="confirmed.emit()"
          >
            Supprimer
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
