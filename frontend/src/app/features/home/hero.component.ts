import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-hero',
  imports: [RouterLink],
  template: `
    <section
      class="relative isolate flex min-h-[88vh] items-center overflow-hidden bg-soft-blue"
      aria-labelledby="hero-heading"
    >
      <div class="absolute inset-0 -z-10" aria-hidden="true">
        <img class="hero-image h-full w-full object-cover" src="/images/hero.jpg" alt="" />
      </div>

      <div
        class="absolute inset-y-0 left-0 z-0 w-full bg-gradient-to-r from-white/95 via-white/85 to-white/20 md:w-[78%] md:to-transparent"
        aria-hidden="true"
      ></div>

      <div class="relative z-10 mx-auto w-full max-w-7xl px-5 py-20 md:px-8 lg:py-28">
        <div class="max-w-2xl text-left">
          <p class="mb-6 text-sm font-semibold tracking-wide text-ink/80 md:text-base">
            Psychologues vérifiés en Tunisie
          </p>

          <h1
            id="hero-heading"
            class="font-serif font-light text-4xl leading-tight text-balance text-ink md:text-5xl lg:text-6xl"
          >
            Parler à quelqu'un, c'est déjà avancer.
          </h1>

          <p class="mt-6 max-w-xl text-base leading-7 text-ink md:text-lg md:leading-8">
            Dites-nous ce que vous traversez, où vous habitez et dans quelle langue vous préférez
            parler. Nous vous présentons des psychologues qui vous correspondent.
          </p>

          <div class="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              class="inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-6 py-3 text-[19px] font-semibold text-ink transition-colors hover:bg-[#6d87a1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              routerLink="/matching"
              >Trouver mon psychologue</a
            >
            <a
              class="inline-flex min-h-12 items-center justify-center rounded-xl border border-ink/60 bg-white/70 px-6 py-3 text-base font-semibold text-ink transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              routerLink="/psychologists"
              >Voir les profils</a
            >
          </div>

          <p class="mt-5 text-sm leading-6 text-ink/80">
            Gratuit, sans engagement. Tammini ne pose pas de diagnostic.
          </p>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      @keyframes hero-image-zoom {
        from {
          transform: scale(1);
        }

        to {
          transform: scale(1.06);
        }
      }

      .hero-image {
        animation: hero-image-zoom 20s ease-in-out infinite alternate;
      }

      @media (prefers-reduced-motion: reduce) {
        .hero-image {
          animation: none;
        }
      }
    `,
  ],
})
export class HeroComponent {}
