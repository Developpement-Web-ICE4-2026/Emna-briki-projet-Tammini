import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-coming-soon',
  imports: [RouterLink],
  template: `
    <main class="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-start justify-center px-5 py-20 md:px-8">
      <p class="text-sm font-semibold tracking-[0.16em] text-ink/65">TAMMINI</p>
      <h1 class="mt-4 font-serif text-4xl font-light leading-tight text-ink md:text-5xl">
        Cette page arrive bientôt.
      </h1>
      <p class="mt-4 max-w-xl leading-7 text-ink/75">
        Nous préparons cette fonctionnalité. En attendant, vous pouvez revenir à l'accueil.
      </p>
      <a
        class="mt-7 rounded-xl bg-primary px-5 py-3 font-semibold text-ink transition-colors hover:bg-[#6d87a1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
        routerLink="/home"
        >Retour à l'accueil</a
      >
    </main>
  `,
})
export class ComingSoonComponent {}
