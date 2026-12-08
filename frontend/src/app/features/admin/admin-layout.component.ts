import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminVerificationService } from '../../core/services/admin-verification.service';
import { NotificationService } from '../../core/services/notification.service';
import { apiErrorMessage } from '../../shared/utils/api-error-message';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="min-h-[70vh] bg-[#F7F2EA]">
      <div class="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <header class="mb-6">
          <p class="text-xs font-semibold tracking-[0.18em] text-ink/60">ESPACE ADMINISTRATEUR</p>
          <h1 class="mt-2 font-serif text-3xl font-medium text-ink md:text-4xl">Administration</h1>
        </header>
        <div class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
          <aside class="mb-6 rounded-2xl border border-ink/10 bg-white p-3 shadow-sm lg:mb-0 lg:h-fit lg:p-4">
            <nav aria-label="Navigation d'administration" class="flex gap-2 overflow-x-auto lg:flex-col">
              <a
                class="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-ink/75 transition hover:bg-beige/35 hover:text-ink"
                routerLink="/admin/dashboard"
                routerLinkActive="bg-soft-blue/60 text-ink"
                ariaCurrentWhenActive="page"
              >
                Tableau de bord
              </a>
              <a
                class="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-ink/75 transition hover:bg-beige/35 hover:text-ink"
                routerLink="/admin/specialties"
                routerLinkActive="bg-soft-blue/60 text-ink"
                ariaCurrentWhenActive="page"
              >
                Spécialités
              </a>
              <a
                class="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-ink/75 transition hover:bg-beige/35 hover:text-ink"
                routerLink="/admin/concerns"
                routerLinkActive="bg-soft-blue/60 text-ink"
                ariaCurrentWhenActive="page"
              >
                Mots-clés
              </a>
              <a
                class="flex items-center justify-between gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-ink/75 transition hover:bg-beige/35 hover:text-ink"
                routerLink="/admin/verifications"
                routerLinkActive="bg-soft-blue/60 text-ink"
                ariaCurrentWhenActive="page"
              >
                <span>Vérifications</span>
                @if (verifications.pendingCount() > 0) {
                  <span
                    class="inline-flex min-w-6 items-center justify-center rounded-full bg-blush px-2 py-0.5 text-xs font-bold text-ink"
                    [attr.aria-label]="verifications.pendingCount() + ' profils en attente'"
                  >
                    {{ verifications.pendingCount() }}
                  </span>
                }
              </a>
              <a
                class="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-ink/75 transition hover:bg-beige/35 hover:text-ink"
                routerLink="/admin/age-groups"
                routerLinkActive="bg-soft-blue/60 text-ink"
                ariaCurrentWhenActive="page"
              >
                Tranches d'âge
              </a>
            </nav>
          </aside>
          <section class="min-w-0">
            <router-outlet />
          </section>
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
