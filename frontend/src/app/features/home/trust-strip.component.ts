import { Component } from '@angular/core';

@Component({
  selector: 'app-trust-strip',
  template: `
    <section class="bg-beige/70" aria-label="À propos de Tammini">
      <ul
        class="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-ink/15 px-5 py-2 sm:grid-cols-2 sm:divide-y-0 md:px-8 lg:grid-cols-4 lg:divide-x lg:divide-y-0"
      >
        @for (statement of statements; track statement) {
          <li class="py-5 text-left text-sm font-medium leading-6 text-ink sm:px-5 lg:px-6">
            {{ statement }}
          </li>
        }
      </ul>
    </section>
  `,
})
export class TrustStripComponent {
  readonly statements = [
    'Profils vérifiés par notre équipe',
    'Consultations au cabinet',
    'Arabe, français, anglais',
    'Tunis, Sfax, Sousse et ailleurs',
  ];
}
