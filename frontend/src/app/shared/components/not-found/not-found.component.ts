import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <main class="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
      <p class="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
        Page introuvable
      </p>
      <h1 class="mt-4 font-serif text-4xl font-light text-ink md:text-5xl">
        Cette page n'existe pas.
      </h1>
      <a
        class="mt-8 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-ink transition hover:bg-primary/80"
        routerLink="/home"
        >Retour à l'accueil</a
      >
    </main>
  `,
})
export class NotFoundComponent {}
