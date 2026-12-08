import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminVerificationService } from '../../core/services/admin-verification.service';
import { NotificationService } from '../../core/services/notification.service';
import { apiErrorMessage } from '../../shared/utils/api-error-message';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="min-h-[calc(100vh-4.5rem)] bg-[#F7F2EA] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div class="mx-auto max-w-7xl">
        <header class="mb-7">
          <p class="text-sm font-semibold tracking-[0.14em] text-ink/65">TAMMINI · ADMINISTRATION</p>
          <h1 class="mt-2 font-serif text-4xl font-medium text-ink">Votre espace de gestion</h1>
        </header>

        <div class="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
          <aside class="h-fit rounded-2xl border border-ink/10 bg-white p-4 shadow-sm">
            <h2 class="px-3 py-2 text-xs font-bold tracking-[0.12em] text-ink/55">
              NAVIGATION
            </h2>
            <nav aria-label="Navigation d'administration" class="flex gap-2 overflow-x-auto lg:flex-col">
              <a
                class="whitespace-nowrap rounded-xl px-3 py-3 text-sm font-medium text-ink hover:bg-soft-blue/40 focus-visible:outline-2 focus-visible:outline-primary"
                routerLink="/admin/dashboard"
                routerLinkActive="bg-soft-blue/60 font-semibold"
                ariaCurrentWhenActive="page"
                >Tableau de bord</a
              >
              <a
                class="whitespace-nowrap rounded-xl px-3 py-3 text-sm font-medium text-ink hover:bg-soft-blue/40 focus-visible:outline-2 focus-visible:outline-primary"
                routerLink="/admin/specialties"
                routerLinkActive="bg-soft-blue/60 font-semibold"
                ariaCurrentWhenActive="page"
                >Spécialités</a
              >
              <a
                class="whitespace-nowrap rounded-xl px-3 py-3 text-sm font-medium text-ink hover:bg-soft-blue/40 focus-visible:outline-2 focus-visible:outline-primary"
                routerLink="/admin/concerns"
                routerLinkActive="bg-soft-blue/60 font-semibold"
                ariaCurrentWhenActive="page"
                >Mots-clés</a
              >
              <a
                class="whitespace-nowrap rounded-xl px-3 py-3 text-sm font-medium text-ink hover:bg-soft-blue/40 focus-visible:outline-2 focus-visible:outline-primary"
                routerLink="/admin/age-groups"
                routerLinkActive="bg-soft-blue/60 font-semibold"
                ariaCurrentWhenActive="page"
                >Tranches d'âge</a
              >
              <a
                class="flex items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 py-3 text-sm font-medium text-ink hover:bg-soft-blue/40 focus-visible:outline-2 focus-visible:outline-primary"
                routerLink="/admin/verifications"
                routerLinkActive="bg-soft-blue/60 font-semibold"
                ariaCurrentWhenActive="page"
              >
                <span>Vérifications</span>
                @if (verifications.pendingCount() > 0) {
                  <span
                    class="inline-flex min-w-6 items-center justify-center rounded-full bg-blush px-2 py-0.5 text-xs font-bold text-ink"
                    [attr.aria-label]="verifications.pendingCount() + ' profils en attente'"
                  >{{ verifications.pendingCount() }}</span>
                }
              </a>
            </nav>
          </aside>

          <div class="min-w-0">
            <router-outlet />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AdminLayoutComponent {
  readonly verifications = inject(AdminVerificationService);
  private readonly notifications = inject(NotificationService);

  constructor() {
    this.verifications.refreshPendingCount().subscribe({
      error: (error: unknown) =>
        this.notifications.show(apiErrorMessage(error, 'Le nombre de profils à vérifier est indisponible.')),
    });
  }
}
