import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Appointment } from '../../core/models/appointment.model';
import { Review } from '../../core/models/review.model';
import { AppointmentService } from '../../core/services/appointment.service';
import { NotificationService } from '../../core/services/notification.service';
import { ReviewService } from '../../core/services/review.service';
import { AppointmentCardComponent } from '../../shared/components/appointment-card/appointment-card.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { apiErrorMessage } from '../../shared/utils/api-error-message';

type AppointmentTab = 'upcoming' | 'history';
const activeStatuses = new Set(['PENDING', 'CONFIRMED']);

@Component({
  selector: 'app-patient-appointments-page',
  imports: [AppointmentCardComponent, ConfirmDialogComponent, RouterLink],
  template: `
    <main class="space-y-6">
      <header>
        <p class="text-sm font-semibold text-ink/60">Votre suivi</p>
        <h2 class="mt-1 font-serif text-3xl font-medium text-ink">
          {{ activeTab() === 'upcoming' ? 'Mes rendez-vous' : 'Historique' }}
        </h2>
        <p class="mt-2 text-sm leading-6 text-ink/70">
          Retrouvez ici vos demandes et vos rendez-vous avec les psychologues.
        </p>
      </header>

      <nav class="flex gap-2" aria-label="Onglets des rendez-vous">
        <a
          [class]="'rounded-full border px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary ' +
            (activeTab() === 'upcoming' ? 'border-primary bg-soft-blue/60' : 'border-ink/15 bg-white')"
          routerLink="/patient/appointments"
          [attr.aria-current]="activeTab() === 'upcoming' ? 'page' : null"
        >À venir</a>
        <a
          [class]="'rounded-full border px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary ' +
            (activeTab() === 'history' ? 'border-primary bg-soft-blue/60' : 'border-ink/15 bg-white')"
          routerLink="/patient/history"
          [attr.aria-current]="activeTab() === 'history' ? 'page' : null"
        >Historique</a>
      </nav>

      @if (error()) {
        <p class="rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
          {{ error() }}
        </p>
      }
      @if (reviews.mineError(); as reviewError) {
        <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
          <p>{{ reviewError }}</p>
          <button
            class="rounded-lg border border-ink/20 bg-white px-3 py-2 font-semibold focus-visible:outline-2 focus-visible:outline-primary"
            type="button"
            (click)="loadMyReviews()"
          >Réessayer</button>
        </div>
      }

      @if (loading()) {
        <p class="rounded-2xl bg-white p-8 text-center text-sm text-ink/65 shadow-sm" role="status">
          Chargement de vos rendez-vous…
        </p>
      } @else if (visibleAppointments().length === 0) {
        <section class="rounded-2xl bg-white px-6 py-10 text-center shadow-sm">
          <h3 class="font-serif text-2xl font-medium text-ink">
            {{ activeTab() === 'upcoming' ? 'Aucun rendez-vous à venir' : 'Votre historique est vide' }}
          </h3>
          <p class="mt-2 text-sm leading-6 text-ink/70">
            {{ activeTab() === 'upcoming'
              ? 'Lorsque vous demanderez un rendez-vous, il apparaîtra ici.'
              : 'Les rendez-vous terminés ou annulés apparaîtront ici.' }}
          </p>
          @if (activeTab() === 'upcoming') {
            <a
              class="mt-5 inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-ink hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-primary"
              routerLink="/psychologists"
            >Découvrir les psychologues</a>
          }
        </section>
      } @else {
        <section class="space-y-4" aria-label="Liste des rendez-vous">
          @for (appointment of visibleAppointments(); track appointment.id) {
            <app-appointment-card
              [appointment]="appointment"
              viewerRole="PATIENT"
              [reviewed]="reviewedAppointmentIds().has(appointment.id)"
              [reviewStatusLoaded]="reviewStatusLoaded()"
              (cancelled)="requestCancel($event)"
              (reviewSubmitted)="onReviewSubmitted($event)"
            />
          }
        </section>
      }

      @if (pendingCancellation(); as appointment) {
        <app-confirm-dialog
          title="Annuler ce rendez-vous ?"
          [message]="cancellationMessage(appointment)"
          (confirmed)="confirmCancellation()"
          (cancelled)="pendingCancellation.set(null)"
        />
      }
    </main>
  `,
})
export class PatientAppointmentsPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);
  readonly appointments = inject(AppointmentService);
  readonly reviews = inject(ReviewService);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly allAppointments = signal<Appointment[]>([]);
  readonly reviewedAppointmentIds = signal(new Set<string>());
  readonly reviewStatusLoaded = signal(false);
  readonly pendingCancellation = signal<Appointment | null>(null);
  readonly activeTab = signal<AppointmentTab>(
    this.route.snapshot.data['history'] === true ? 'history' : 'upcoming',
  );
  readonly visibleAppointments = computed(() => {
    const history = this.activeTab() === 'history';
    return this.allAppointments().filter((appointment) =>
      history
        ? !activeStatuses.has(appointment.status)
        : activeStatuses.has(appointment.status),
    );
  });

  constructor() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      this.activeTab.set(data['history'] === true ? 'history' : 'upcoming');
    });
    this.loadAppointments();
    this.loadMyReviews();
  }

  loadMyReviews(): void {
    this.reviewStatusLoaded.set(false);
    this.reviews
      .loadMine()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (items) => {
          this.reviewedAppointmentIds.set(new Set(items.map((review) => review.appointmentId)));
          this.reviewStatusLoaded.set(true);
        },
        error: () => this.reviewStatusLoaded.set(false),
      });
  }

  onReviewSubmitted(review: Review): void {
    this.reviewedAppointmentIds.update((ids) => new Set([...ids, review.appointmentId]));
    this.notifications.show('Votre avis a été publié.');
  }

  requestCancel(appointment: Appointment): void {
    this.pendingCancellation.set(appointment);
  }

  cancellationMessage(appointment: Appointment): string {
    return `Voulez-vous vraiment annuler le rendez-vous du ${new Date(appointment.appointmentDate).toLocaleString('fr-TN')} ?`;
  }

  confirmCancellation(): void {
    const appointment = this.pendingCancellation();
    if (!appointment) return;
    this.pendingCancellation.set(null);
    this.error.set(null);
    this.appointments
      .updateStatus(appointment.id, 'CANCELLED')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
      next: () => {
        this.notifications.show('Votre rendez-vous a été annulé.');
        this.loadAppointments();
      },
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Impossible d’annuler ce rendez-vous. Réessayez.')),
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
      error: (error: unknown) =>
        this.setLoadError(error),
      complete: () => this.loading.set(false),
      });
  }

  private setLoadError(error: unknown): void {
    this.error.set(apiErrorMessage(error, 'Impossible de charger vos rendez-vous. Réessayez.'));
    this.loading.set(false);
  }
}
