import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Appointment, AppointmentStatus } from '../../core/models/appointment.model';
import { AppointmentService } from '../../core/services/appointment.service';
import { NotificationService } from '../../core/services/notification.service';
import { AppointmentCardComponent } from '../../shared/components/appointment-card/appointment-card.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { apiErrorMessage } from '../../shared/utils/api-error-message';

interface CalendarDay {
  date: string;
  label: string;
  appointments: Appointment[];
}

interface CalendarAction {
  appointment: Appointment;
  status: AppointmentStatus;
}

@Component({
  selector: 'app-psychologist-calendar-page',
  imports: [AppointmentCardComponent, ConfirmDialogComponent],
  template: `
    <main class="space-y-6">
      <header>
        <p class="text-sm font-semibold text-ink/60">Organisation de la semaine</p>
        <h2 class="mt-1 font-serif text-3xl font-medium text-ink">Mon calendrier</h2>
      </header>

      <nav class="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm" aria-label="Navigation entre les semaines">
        <button
          class="rounded-xl border border-ink/15 px-4 py-2 text-sm font-semibold text-ink hover:bg-beige/30 focus-visible:outline-2 focus-visible:outline-primary"
          type="button"
          (click)="moveWeek(-1)"
        >Semaine précédente</button>
        <p class="text-center text-sm font-semibold text-ink" aria-live="polite">{{ weekLabel() }}</p>
        <button
          class="rounded-xl border border-ink/15 px-4 py-2 text-sm font-semibold text-ink hover:bg-beige/30 focus-visible:outline-2 focus-visible:outline-primary"
          type="button"
          (click)="moveWeek(1)"
        >Semaine suivante</button>
      </nav>

      @if (error()) {
        <p class="rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
          {{ error() }}
        </p>
      }

      @if (loading()) {
        <p class="rounded-2xl bg-white p-8 text-center text-sm text-ink/65 shadow-sm" role="status">
          Chargement du calendrier…
        </p>
      } @else if (days().length === 0) {
        <section class="rounded-2xl bg-white px-6 py-10 text-center shadow-sm">
          <h3 class="font-serif text-2xl font-medium text-ink">Aucun rendez-vous cette semaine</h3>
          <p class="mt-2 text-sm text-ink/70">
            Les rendez-vous confirmés de la semaine sélectionnée apparaîtront ici.
          </p>
        </section>
      } @else {
        <section class="space-y-6" aria-label="Rendez-vous confirmés de la semaine">
          @for (day of days(); track day.date) {
            <section class="space-y-3" [attr.aria-label]="day.label">
              <h3 class="border-b border-ink/10 pb-2 font-serif text-xl font-medium capitalize text-ink">
                {{ day.label }}
              </h3>
              @for (appointment of day.appointments; track appointment.id) {
                <app-appointment-card
                  [appointment]="appointment"
                  viewerRole="PSYCHOLOGIST"
                  (completed)="requestAction($event, 'COMPLETED')"
                  (noShow)="requestAction($event, 'NO_SHOW')"
                  (cancelled)="requestAction($event, 'CANCELLED')"
                />
              }
            </section>
          }
        </section>
      }

      @if (pendingAction(); as action) {
        <app-confirm-dialog
          [title]="actionTitle(action.status)"
          [message]="actionMessage(action)"
          (confirmed)="confirmAction()"
          (cancelled)="pendingAction.set(null)"
        />
      }
    </main>
  `,
})
export class PsychologistCalendarPageComponent {
  private readonly appointments = inject(AppointmentService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly allAppointments = signal<Appointment[]>([]);
  readonly weekStart = signal(mondayOf(tunisDate(new Date())));
  readonly pendingAction = signal<CalendarAction | null>(null);
  readonly weekEnd = computed(() => addDays(this.weekStart(), 6));
  readonly weekLabel = computed(
    () => `${this.formatDate(this.weekStart())} — ${this.formatDate(this.weekEnd())}`,
  );
  readonly days = computed<CalendarDay[]>(() => {
    const start = this.weekStart();
    const end = this.weekEnd();
    const byDate = new Map<string, Appointment[]>();
    for (const appointment of this.allAppointments()) {
      if (appointment.status !== 'CONFIRMED') continue;
      const date = tunisDate(new Date(appointment.appointmentDate));
      if (date < start || date > end) continue;
      const items = byDate.get(date) ?? [];
      items.push(appointment);
      byDate.set(date, items);
    }
    return [...byDate.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, appointments]) => ({
        date,
        label: this.formatDay(date),
        appointments: appointments.sort((a, b) =>
          a.appointmentDate.localeCompare(b.appointmentDate),
        ),
      }));
  });

  constructor() {
    this.loadAppointments();
  }

  moveWeek(offset: number): void {
    this.weekStart.update((date) => addDays(date, offset * 7));
  }

  requestAction(appointment: Appointment, status: AppointmentStatus): void {
    this.pendingAction.set({ appointment, status });
  }

  actionTitle(status: AppointmentStatus): string {
    if (status === 'COMPLETED') return 'Terminer ce rendez-vous ?';
    if (status === 'NO_SHOW') return 'Signaler une absence ?';
    return 'Annuler ce rendez-vous ?';
  }

  actionMessage(action: CalendarAction): string {
    const date = new Date(action.appointment.appointmentDate).toLocaleString('fr-TN');
    if (action.status === 'COMPLETED') return `Confirmer que le rendez-vous du ${date} est terminé ?`;
    if (action.status === 'NO_SHOW') return `Confirmer que le patient était absent au rendez-vous du ${date} ?`;
    return `Voulez-vous vraiment annuler le rendez-vous confirmé du ${date} ?`;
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
          const message =
            action.status === 'COMPLETED'
              ? 'Le rendez-vous est marqué comme terminé.'
              : action.status === 'NO_SHOW'
                ? 'L’absence a été enregistrée.'
                : 'Le rendez-vous a été annulé.';
          this.notifications.show(message);
          this.loadAppointments();
        },
        error: (error: unknown) =>
          this.error.set(apiErrorMessage(error, 'Impossible de modifier ce rendez-vous. Réessayez.')),
      });
  }

  private loadAppointments(): void {
    this.loading.set(true);
    this.error.set(null);
    this.appointments
      .listAcrossScopes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (items) => this.allAppointments.set(items),
        error: (error: unknown) => {
          this.error.set(apiErrorMessage(error, 'Impossible de charger le calendrier. Réessayez.'));
          this.loading.set(false);
        },
        complete: () => this.loading.set(false),
      });
  }

  private formatDate(value: string): string {
    const [year, month, day] = value.split('-').map(Number);
    return new Intl.DateTimeFormat('fr-TN', {
      timeZone: 'Africa/Tunis',
      day: 'numeric',
      month: 'short',
    }).format(new Date(Date.UTC(year, month - 1, day, 12)));
  }

  private formatDay(value: string): string {
    const [year, month, day] = value.split('-').map(Number);
    return new Intl.DateTimeFormat('fr-TN', {
      timeZone: 'Africa/Tunis',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date(Date.UTC(year, month - 1, day, 12)));
  }
}

function tunisDate(value: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Tunis',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(value);
  const fields = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
  return `${fields['year']}-${fields['month']}-${fields['day']}`;
}

function addDays(date: string, count: number): string {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + count);
  return value.toISOString().slice(0, 10);
}

function mondayOf(date: string): string {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  const daysSinceMonday = (weekday + 6) % 7;
  return addDays(date, -daysSinceMonday);
}
