import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  template: `
    <main class="bg-lavender/25 px-5 py-16 md:py-24">
      <section class="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm md:p-12">
        <p class="text-sm font-semibold tracking-wide text-ink/60">Administration</p>
        <h1 class="mt-3 font-serif text-4xl font-medium text-ink">
          Bonjour {{ auth.currentUser()?.firstName }}.
        </h1>
        <p class="mt-4 max-w-2xl leading-7 text-ink/75">
          Bienvenue dans l'espace d'administration de Tammini.
        </p>
      </section>
    </main>
  `,
})
export class AdminDashboardComponent {
  readonly auth = inject(AuthService);
}
