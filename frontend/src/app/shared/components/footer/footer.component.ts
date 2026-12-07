import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { HealthResponse } from '../../../core/models/health-response';
import { HealthService } from '../../../core/services/health.service';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  template: `
    <footer class="border-t border-ink/10 bg-white px-5 py-8 md:px-8">
      <div
        class="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-center md:justify-between"
      >
        <div>
          <a class="font-serif text-2xl font-medium text-ink" routerLink="/home">Tammini</a>
          <p class="mt-1 max-w-md text-sm leading-6 text-ink/70">
            Un premier pas vers un accompagnement qui vous correspond.
          </p>
          <p class="mt-2 text-xs text-ink/60">Projet universitaire - données fictives</p>
        </div>

        <nav class="flex flex-wrap gap-x-5 gap-y-2" aria-label="Navigation de pied de page">
          @for (link of links; track link.label) {
            <a
              class="rounded-sm text-sm text-ink/75 underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              [routerLink]="link.path"
              >{{ link.label }}</a
            >
          }
        </nav>

        @if (showApiStatus) {
          <div
            class="w-fit rounded-full bg-ink/5 px-3 py-1 text-xs text-ink/75"
            role="status"
            aria-live="polite"
          >
            @if (health(); as result) {
              <span>API · base de données: {{ result.database }}</span>
            } @else if (healthError()) {
              <span>API indisponible</span>
            } @else {
              <span>API · vérification…</span>
            }
          </div>
        }
      </div>
    </footer>
  `,
})
export class FooterComponent implements OnInit {
  private readonly healthService = inject(HealthService);
  readonly health = signal<HealthResponse | null>(null);
  readonly healthError = signal(false);
  readonly showApiStatus = !environment.production;
  readonly links = [
    { label: 'Accueil', path: '/home' },
    { label: 'Psychologues', path: '/psychologists' },
    { label: 'Connexion', path: '/login' },
    { label: 'Créer un compte', path: '/register' },
  ];

  ngOnInit(): void {
    if (!this.showApiStatus) {
      return;
    }

    this.healthService.getHealth().subscribe({
      next: (result) => this.health.set(result),
      error: () => this.healthError.set(true),
    });
  }
}
