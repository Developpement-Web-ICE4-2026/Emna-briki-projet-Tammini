import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-patient-dashboard',
  template: `
    <main class="bg-beige/25 px-5 py-16 md:py-24">
      <section class="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm md:p-12">
        <p class="text-sm font-semibold tracking-wide text-ink/60">Votre espace patient</p>
        <h1 class="mt-3 font-serif text-4xl font-medium text-ink">
          Bonjour {{ auth.currentUser()?.firstName }}.
        </h1>
        <p class="mt-4 max-w-2xl leading-7 text-ink/75">
          Prenez le temps qu'il vous faut. Votre parcours vers un accompagnement adapté commence
          ici.
        </p>
      </section>
    </main>
  `,
})
export class PatientDashboardComponent {
  readonly auth = inject(AuthService);
}
