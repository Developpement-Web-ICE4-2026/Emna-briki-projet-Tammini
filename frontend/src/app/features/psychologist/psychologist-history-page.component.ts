import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Appointment } from '../../core/models/appointment.model';
import { AppointmentService } from '../../core/services/appointment.service';
import { AppointmentCardComponent } from '../../shared/components/appointment-card/appointment-card.component';
import { apiErrorMessage } from '../../shared/utils/api-error-message';

const finalStatuses = new Set(['REFUSED', 'CANCELLED', 'COMPLETED', 'NO_SHOW']);

@Component({
  selector: 'app-psychologist-history-page',
  imports: [AppointmentCardComponent],
  template: `
    <main class="space-y-6">
      <header>
        <p class="text-sm font-semibold text-ink/60">Rendez-vous terminés</p>
        <h2 class="mt-1 font-serif text-3xl font-medium text-ink">Historique</h2>
        <p class="mt-2 text-sm leading-6 text-ink/70">
          Consultez les rendez-vous passés, refusés ou annulés.
        </p>
      </header>

      @if (error()) {
        <p class="rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
          {{ error() }}
        </p>
      }

      @if (loading()) {
        <p class="rounded-2xl bg-white p-8 text-center text-sm text-ink/65 shadow-sm" role="status">
          Chargement de l'historique…
        </p>
      } @else if (history().length === 0) {
        <section class="rounded-2xl bg-white px-6 py-10 text-center shadow-sm">
          <h3 class="font-serif text-2xl font-medium text-ink">Aucun rendez-vous dans l'historique</h3>
          <p class="mt-2 text-sm text-ink/70">Les rendez-vous finalisés apparaîtront ici.</p>
        </section>
      } @else {
        <section class="space-y-4" aria-label="Historique des rendez-vous">
          @for (appointment of history(); track appointment.id) {
            <app-appointment-card
              [appointment]="appointment"
              viewerRole="PSYCHOLOGIST"
            />
          }
        </section>
      }
    </main>
  `,
})
export class PsychologistHistoryPageComponent {
  private readonly appointments = inject(AppointmentService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly history = signal<Appointment[]>([]);

  constructor() {
    this.loadHistory();
  }

  private loadHistory(): void {
    this.loading.set(true);
    this.error.set(null);
    this.appointments
      .listAcrossScopes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (items) => this.history.set(items.filter((item) => finalStatuses.has(item.status))),
        error: (error: unknown) => {
          this.error.set(apiErrorMessage(error, "Impossible de charger l'historique. Réessayez."));
          this.loading.set(false);
        },
        complete: () => this.loading.set(false),
      });
  }
}
