import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Appointment } from '../../core/models/appointment.model';
import { AppointmentService } from '../../core/services/appointment.service';
import { NotificationService } from '../../core/services/notification.service';
import { AppointmentCardComponent } from '../../shared/components/appointment-card/appointment-card.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { apiErrorMessage } from '../../shared/utils/api-error-message';

interface RequestedAction {
  appointment: Appointment;
  status: 'CONFIRMED' | 'REFUSED';
}

@Component({
  selector: 'app-psychologist-requests-page',
  imports: [AppointmentCardComponent, ConfirmDialogComponent],
  template: `
    <main class="space-y-6">
      <header>
        <p class="text-sm font-semibold text-ink/60">Votre agenda</p>
        <h2 class="mt-1 font-serif text-3xl font-medium text-ink">Demandes de rendez-vous</h2>
        <p class="mt-2 text-sm leading-6 text-ink/70">
          Confirmez une demande pour réserver le créneau. Les autres demandes sur ce créneau seront
          alors refusées automatiquement.
        </p>
      </header>

      @if (error()) {
        <p class="rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
          {{ error() }}
        </p>
      }

      @if (loading()) {
        <p class="rounded-2xl bg-white p-8 text-center text-sm text-ink/65 shadow-sm" role="status">
          Chargement des demandes…
        </p>
      } @else if (requests().length === 0) {
        <section class="rounded-2xl bg-white px-6 py-10 text-center shadow-sm">
          <h3 class="font-serif text-2xl font-medium text-ink">Aucune demande en attente</h3>
          <p class="mt-2 text-sm text-ink/70">Les nouvelles demandes apparaîtront ici.</p>
        </section>
      } @else {
        <section class="space-y-4" aria-label="Demandes en attente">
          @for (appointment of requests(); track appointment.id) {
            <app-appointment-card
              [appointment]="appointment"
              viewerRole="PSYCHOLOGIST"
              (confirmed)="requestAction($event, 'CONFIRMED')"
              (refused)="requestAction($event, 'REFUSED')"
            />
          }
        </section>
      }

      @if (pendingAction(); as action) {
        <app-confirm-dialog
          [title]="action.status === 'CONFIRMED' ? 'Confirmer ce rendez-vous ?' : 'Refuser cette demande ?'"
          [message]="confirmationMessage(action)"
          (confirmed)="confirmAction()"
          (cancelled)="pendingAction.set(null)"
        />
      }
    </main>
  `,
})
export class PsychologistRequestsPageComponent {
  private readonly appointments = inject(AppointmentService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly requests = signal<Appointment[]>([]);
  readonly pendingAction = signal<RequestedAction | null>(null);

  constructor() {
    this.loadRequests();
  }

  requestAction(appointment: Appointment, status: RequestedAction['status']): void {
    this.pendingAction.set({ appointment, status });
  }

  confirmationMessage(action: RequestedAction): string {
    const date = new Date(action.appointment.appointmentDate).toLocaleString('fr-TN');
    return action.status === 'CONFIRMED'
      ? `Confirmer le rendez-vous du ${date} ? Le créneau sera réservé et les autres demandes en attente seront refusées.`
      : `Refuser la demande de rendez-vous du ${date} ?`;
  }

  confirmAction(): void {
    const action = this.pendingAction();
    if (!action) return;
    this.pendingAction.set(null);
    this.error.set(null);
    this.appointments
      .updateStatus(action.appointment.id, action.status)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.notifications.show(
            action.status === 'CONFIRMED'
              ? 'Le rendez-vous est confirmé.'
              : 'La demande a été refusée.',
          );
          this.loadRequests();
        },
        error: (error: unknown) =>
          this.error.set(apiErrorMessage(error, 'Impossible de traiter cette demande. Réessayez.')),
      });
  }

  private loadRequests(): void {
    this.loading.set(true);
    this.error.set(null);
    this.appointments
      .listAcrossScopes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (items) => this.requests.set(items.filter((item) => item.status === 'PENDING')),
        error: (error: unknown) => {
          this.error.set(apiErrorMessage(error, 'Impossible de charger les demandes. Réessayez.'));
          this.loading.set(false);
        },
        complete: () => this.loading.set(false),
      });
  }
}
