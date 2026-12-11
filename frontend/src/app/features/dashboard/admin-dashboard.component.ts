import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppointmentStatus } from '../../core/models/appointment.model';
import { AppointmentStatusPipe } from '../../shared/pipes/appointment-status.pipe';
import { VerificationStatus } from '../../core/models/psychologist.model';
import { AdminStatistics } from '../../core/models/admin-statistics.model';
import { AdminService } from '../../core/services/admin.service';
import { VerificationStatusPipe } from '../../shared/pipes/verification-status.pipe';

const appointmentStatuses: AppointmentStatus[] = [
  'PENDING',
  'CONFIRMED',
  'REFUSED',
  'CANCELLED',
  'COMPLETED',
  'NO_SHOW',
];

const psychologistStatuses: Array<{
  status: VerificationStatus;
  countKey: keyof AdminStatistics['psychologists'];
}> = [
  { status: 'EN_ATTENTE', countKey: 'pending' },
  { status: 'VERIFIE', countKey: 'verified' },
  { status: 'REFUSE', countKey: 'refused' },
  { status: 'A_COMPLETER', countKey: 'toComplete' },
];

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, AppointmentStatusPipe, VerificationStatusPipe],
  template: `
    <main class="space-y-6">
      <header>
        <p class="text-sm font-semibold text-ink/60">Administration</p>
        <h2 class="mt-1 font-serif text-3xl font-medium text-ink">Tableau de bord</h2>
        <p class="mt-2 text-sm leading-6 text-ink/70">
          Vue d’ensemble de l’activité de la plateforme.
        </p>
      </header>

      @if (admin.error()) {
        <section class="rounded-2xl border border-blush bg-white p-5" role="alert">
          <p class="text-sm text-ink">{{ admin.error() }}</p>
          <button
            class="mt-4 min-h-11 rounded-xl border border-ink/20 px-4 py-2 text-sm font-semibold text-ink hover:bg-soft-blue/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            type="button"
            [disabled]="admin.loading()"
            (click)="loadStatistics()"
          >
            Réessayer
          </button>
        </section>
      }

      @if (admin.loading() && !admin.statistics()) {
        <p class="rounded-2xl bg-white p-8 text-center text-sm text-ink/65 shadow-sm" role="status">
          Chargement des statistiques…
        </p>
      } @else if (admin.statistics(); as stats) {
        <section
          class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Indicateurs clés"
        >
          <article class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
            <h3 class="text-sm font-semibold text-ink/70">Utilisateurs</h3>
            <p class="mt-2 font-serif text-4xl font-medium text-ink">{{ stats.users.total }}</p>
            <dl class="mt-4 space-y-2 border-t border-ink/10 pt-3 text-sm">
              <div class="flex justify-between gap-3">
                <dt class="text-ink/65">Patients</dt>
                <dd class="font-semibold text-ink">{{ stats.users.patients }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-ink/65">Psychologues</dt>
                <dd class="font-semibold text-ink">{{ stats.users.psychologists }}</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-ink/65">Comptes suspendus</dt>
                <dd class="font-semibold text-ink">{{ stats.users.suspendedAccounts }}</dd>
              </div>
            </dl>
          </article>

          <a
            class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
            routerLink="/admin/verifications"
            aria-label="Voir les profils en attente de vérification"
          >
            <h3 class="text-sm font-semibold text-ink/70">
              Psychologues en attente de vérification
            </h3>
            <p class="mt-2 font-serif text-4xl font-medium text-ink">
              {{ stats.psychologists.pending }}
            </p>
            <span
              class="mt-4 inline-block text-sm font-semibold text-ink underline decoration-primary underline-offset-4"
            >
              Consulter les dossiers
            </span>
          </a>

          <article class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
            <h3 class="text-sm font-semibold text-ink/70">Rendez-vous</h3>
            <p class="mt-2 font-serif text-4xl font-medium text-ink">
              {{ stats.appointments.total }}
            </p>
            <p class="mt-4 border-t border-ink/10 pt-3 text-sm text-ink/65">
              {{ stats.appointments.byStatus['PENDING'] }} en attente ·
              {{ stats.appointments.byStatus['COMPLETED'] }} terminés
            </p>
          </article>

          <article class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
            <h3 class="text-sm font-semibold text-ink/70">Avis</h3>
            <p class="mt-2 font-serif text-4xl font-medium text-ink">
              {{ stats.reviews.totalVisible }}
            </p>
            <p class="mt-1 text-sm text-ink/65">Avis visibles</p>
            <dl class="mt-4 space-y-2 border-t border-ink/10 pt-3 text-sm">
              <div class="flex justify-between gap-3">
                <dt class="text-ink/65">Moyenne visible</dt>
                <dd class="font-semibold text-ink">
                  {{
                    stats.reviews.averageRating === null
                      ? '—'
                      : stats.reviews.averageRating.toFixed(1)
                  }}
                  / 5
                </dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-ink/65">Avis masqués</dt>
                <dd class="font-semibold text-ink">{{ stats.reviews.totalHidden }}</dd>
              </div>
            </dl>
          </article>
        </section>

        <section class="grid gap-5 md:grid-cols-2">
          <article class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
            <h3 class="font-serif text-xl font-medium text-ink">Rendez-vous par statut</h3>
            <ul class="mt-4 space-y-3">
              @for (status of appointmentStatuses; track status) {
                @let presentation = status | appointmentStatus;
                <li class="flex items-center justify-between gap-3">
                  <span
                    class="rounded-full px-3 py-1 text-xs font-semibold"
                    [class]="presentation.classes"
                  >
                    {{ presentation.label }}
                  </span>
                  <span class="text-sm font-semibold text-ink">{{
                    stats.appointments.byStatus[status]
                  }}</span>
                </li>
              }
            </ul>
          </article>

          <article class="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm">
            <h3 class="font-serif text-xl font-medium text-ink">Psychologues par statut</h3>
            <ul class="mt-4 space-y-3">
              @for (item of psychologistStatuses; track item.status) {
                <li class="flex items-center justify-between gap-3">
                  <span class="rounded-full bg-beige/45 px-3 py-1 text-xs font-semibold text-ink">
                    {{ item.status | verificationStatus }}
                  </span>
                  <span class="text-sm font-semibold text-ink">{{
                    stats.psychologists[item.countKey]
                  }}</span>
                </li>
              }
            </ul>
          </article>
        </section>
      } @else if (!admin.error()) {
        <p class="rounded-2xl bg-white p-8 text-center text-sm text-ink/65 shadow-sm" role="status">
          Les statistiques ne sont pas disponibles.
        </p>
      }
    </main>
  `,
})
export class AdminDashboardComponent {
  readonly admin = inject(AdminService);
  readonly appointmentStatuses = appointmentStatuses;
  readonly psychologistStatuses = psychologistStatuses;

  constructor() {
    this.loadStatistics();
  }

  loadStatistics(): void {
    this.admin.getStatistics().subscribe();
  }
}
