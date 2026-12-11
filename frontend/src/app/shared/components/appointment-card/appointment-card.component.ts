import { DatePipe, NgClass } from '@angular/common';
import { Component, input, output, signal } from '@angular/core';
import { Role } from '../../../core/models/user.model';
import { Appointment } from '../../../core/models/appointment.model';
import { Review } from '../../../core/models/review.model';
import { ReviewComponent } from '../review/review.component';
import { AppointmentStatusPipe } from '../../pipes/appointment-status.pipe';

@Component({
  selector: 'app-appointment-card',
  imports: [DatePipe, NgClass, AppointmentStatusPipe, ReviewComponent],
  template: `
    @let item = appointment();
    @let state = item.status | appointmentStatus;
    <article class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p class="text-sm font-semibold text-ink/60">
            {{ item.appointmentDate | date: 'EEEE d MMMM y, HH:mm' }}
          </p>
          @if (viewerRole() === 'PATIENT' && item.psychologist) {
            <h3 class="mt-1 font-serif text-2xl font-medium text-ink">
              {{ item.psychologist.user.firstName }} {{ item.psychologist.user.lastName }}
            </h3>
            <p class="mt-1 text-sm text-ink/70">
              {{ item.psychologist.city || 'Ville non renseignée' }}
            </p>
          } @else if (viewerRole() === 'PSYCHOLOGIST' && item.patient) {
            <h3 class="mt-1 font-serif text-2xl font-medium text-ink">
              {{ item.patient.firstName }} {{ item.patient.lastName }}
            </h3>
            @if (item.patient.phone) {
              <p class="mt-1 text-sm text-ink/70">Téléphone : {{ item.patient.phone }}</p>
            }
          }
        </div>
        <span class="rounded-full px-3 py-1 text-xs font-semibold" [ngClass]="state.classes">
          {{ state.label }}
        </span>
      </div>

      <p class="mt-3 text-sm text-ink/70">
        Créneau : {{ item.availability.startTime }} – {{ item.availability.endTime }}
      </p>

      @if (viewerRole() === 'PSYCHOLOGIST' && item.status === 'PENDING') {
        <div class="mt-4 flex flex-wrap gap-2">
          <button
            class="rounded-xl bg-sage px-4 py-2 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-primary"
            type="button"
            (click)="confirmed.emit(item)"
          >Confirmer</button>
          <button
            class="rounded-xl bg-blush px-4 py-2 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-primary"
            type="button"
            (click)="refused.emit(item)"
          >Refuser</button>
        </div>
      }
      @if (viewerRole() === 'PSYCHOLOGIST' && item.status === 'CONFIRMED' && hasStarted(item)) {
        <div class="mt-4 flex flex-wrap gap-2">
          <button
            class="rounded-xl bg-sage px-4 py-2 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-primary"
            type="button"
            (click)="completed.emit(item)"
          >Terminé</button>
          <button
            class="rounded-xl bg-beige px-4 py-2 text-sm font-semibold text-ink focus-visible:outline-2 focus-visible:outline-primary"
            type="button"
            (click)="noShow.emit(item)"
          >Absent</button>
        </div>
      }
      @if (
        (viewerRole() === 'PATIENT' && (item.status === 'PENDING' || item.status === 'CONFIRMED')) ||
        (viewerRole() === 'PSYCHOLOGIST' && item.status === 'CONFIRMED')
      ) {
        <button
          class="mt-4 rounded-xl border border-ink/20 px-4 py-2 text-sm font-semibold text-ink hover:bg-beige/30 focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none"
          type="button"
          (click)="cancelled.emit(item)"
        >Annuler le rendez-vous</button>
      }
      @if (viewerRole() === 'PATIENT' && item.status === 'COMPLETED') {
        @if (reviewed() || reviewPublished()) {
          <p class="mt-4 rounded-lg bg-sage/30 px-3 py-2 text-sm font-semibold text-ink" role="status">
            Avis publié
          </p>
        } @else if (reviewStatusLoaded()) {
          <button
            class="mt-4 rounded-xl border border-primary px-4 py-2.5 text-sm font-semibold text-ink hover:bg-soft-blue/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            type="button"
            [attr.aria-expanded]="reviewFormOpen()"
            (click)="reviewFormOpen.update((open) => !open)"
          >{{ reviewFormOpen() ? 'Fermer le formulaire' : 'Laisser un avis' }}</button>
          @if (reviewFormOpen()) {
            <app-review
              [appointmentId]="item.id"
              (submitted)="onReviewSubmitted($event)"
              (cancelled)="reviewFormOpen.set(false)"
            />
          }
        }
      }
    </article>
  `,
})
export class AppointmentCardComponent {
  readonly appointment = input.required<Appointment>();
  readonly viewerRole = input.required<Role>();
  readonly reviewed = input(false);
  readonly reviewStatusLoaded = input(true);
  readonly confirmed = output<Appointment>();
  readonly refused = output<Appointment>();
  readonly cancelled = output<Appointment>();
  readonly completed = output<Appointment>();
  readonly noShow = output<Appointment>();
  readonly reviewSubmitted = output<Review>();
  readonly reviewFormOpen = signal(false);
  readonly reviewPublished = signal(false);

  hasStarted(appointment: Appointment): boolean {
    return new Date(appointment.appointmentDate).getTime() <= Date.now();
  }

  onReviewSubmitted(review: Review): void {
    this.reviewPublished.set(true);
    this.reviewFormOpen.set(false);
    this.reviewSubmitted.emit(review);
  }
}
