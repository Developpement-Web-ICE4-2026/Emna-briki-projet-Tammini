import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-psychologist-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="min-h-[70vh] bg-[#F7F2EA]">
      <div class="mx-auto max-w-7xl px-4 py-8 md:px-8">
        <header class="mb-6">
          <p class="text-xs font-semibold tracking-[0.18em] text-ink/60">ESPACE PROFESSIONNEL</p>
          <h1 class="mt-2 font-serif text-3xl font-medium text-ink md:text-4xl">Mon espace psychologue</h1>
        </header>
        <div class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
          <aside class="mb-6 rounded-2xl border border-ink/10 bg-white p-3 shadow-sm lg:mb-0 lg:h-fit lg:p-4">
            <nav aria-label="Navigation psychologue" class="flex gap-2 overflow-x-auto lg:flex-col">
              <a
                class="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-ink/75 hover:bg-beige/35"
                routerLink="/psychologist/dashboard"
                routerLinkActive="bg-soft-blue/60 text-ink"
                ariaCurrentWhenActive="page"
              >
                Tableau de bord
              </a>
              <a
                class="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-ink/75 hover:bg-beige/35"
                routerLink="/psychologist/profile"
                routerLinkActive="bg-soft-blue/60 text-ink"
                ariaCurrentWhenActive="page"
              >
                Mon profil
              </a>
              <a
                class="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-ink/75 hover:bg-beige/35"
                routerLink="/psychologist/availabilities"
                routerLinkActive="bg-soft-blue/60 text-ink"
                ariaCurrentWhenActive="page"
              >
                Disponibilités
              </a>
              <a
                class="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-ink/75 hover:bg-beige/35"
                routerLink="/psychologist/requests"
                routerLinkActive="bg-soft-blue/60 text-ink"
                ariaCurrentWhenActive="page"
              >
                Demandes
              </a>
              <a
                class="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-ink/75 hover:bg-beige/35"
                routerLink="/psychologist/calendar"
                routerLinkActive="bg-soft-blue/60 text-ink"
                ariaCurrentWhenActive="page"
              >
                Calendrier
              </a>
              <a
                class="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-ink/75 hover:bg-beige/35"
                routerLink="/psychologist/history"
                routerLinkActive="bg-soft-blue/60 text-ink"
                ariaCurrentWhenActive="page"
              >
                Historique
              </a>
              <a
                class="whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-ink/75 hover:bg-beige/35"
                routerLink="/psychologist/reviews"
                routerLinkActive="bg-soft-blue/60 text-ink"
                ariaCurrentWhenActive="page"
              >
                Avis reçus
              </a>
            </nav>
          </aside>
          <section class="min-w-0"><router-outlet /></section>
        </div>
      </div>
    </div>
  `,
})
export class PsychologistLayoutComponent {}
