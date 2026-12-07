import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forbidden',
  imports: [RouterLink],
  template: `
    <main class="bg-blush/25 px-5 py-20">
      <section class="mx-auto max-w-2xl rounded-2xl bg-white p-8 text-center shadow-sm md:p-12">
        <p class="text-sm font-semibold tracking-wide text-ink/60">Accès protégé</p>
        <h1 class="mt-3 font-serif text-4xl font-medium text-ink">
          Cette page n'est pas accessible.
        </h1>
        <p class="mt-4 leading-7 text-ink/75">
          Votre compte ne dispose pas du rôle nécessaire pour consulter cet espace.
        </p>
        <a
          class="mt-7 inline-flex rounded-xl bg-primary px-5 py-3 font-semibold text-ink hover:bg-primary/80"
          routerLink="/home"
        >
          Retour à l'accueil
        </a>
      </section>
    </main>
  `,
})
export class ForbiddenComponent {}
