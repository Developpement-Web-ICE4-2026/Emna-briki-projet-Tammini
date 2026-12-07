import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-how-it-works',
  imports: [RouterLink, RevealDirective],
  template: `
    <section
      class="relative isolate overflow-hidden bg-[#F7F2EA] px-5 py-20 md:px-8 md:py-28"
      aria-labelledby="steps-heading"
    >
      <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div class="absolute -left-32 -top-32 size-96 rounded-full bg-lavender/55 blur-3xl"></div>
        <div
          class="absolute -bottom-40 -right-32 size-[28rem] rounded-full bg-sage/45 blur-3xl"
        ></div>
      </div>

      <div class="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:gap-12">
        <div class="max-w-lg lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <p class="text-sm font-semibold tracking-[0.16em] text-ink/65">COMMENT ÇA MARCHE</p>
          <h2
            appReveal
            id="steps-heading"
            class="app-reveal mt-4 font-serif text-4xl font-light leading-tight text-ink md:text-5xl"
          >
            Un premier pas, simplement.
          </h2>
          <p class="mt-5 max-w-md text-base leading-7 text-ink/75">
            Trois étapes, à votre rythme. Vous pouvez vous arrêter à tout moment.
          </p>
          <a
            class="mt-8 hidden min-h-12 items-center justify-center rounded-xl bg-primary px-6 py-3 font-semibold text-ink transition-colors hover:bg-[#6d87a1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink lg:inline-flex"
            routerLink="/matching"
          >
            Commencer
          </a>
        </div>

        <div class="lg:col-span-8">
          <ol class="grid gap-14">
            <li appReveal [revealDelay]="0" class="app-reveal step-item relative max-w-xl pt-5">
              <span
                class="step-divider absolute left-0 top-0 h-px w-full bg-ink/15"
                aria-hidden="true"
              ></span>
              <span
                class="step-number inline-block font-serif text-6xl font-light leading-none text-primary md:text-7xl"
              >
                01
              </span>
              <h3 class="mt-3 text-xl font-semibold leading-snug text-ink">
                Vous répondez à quelques questions
              </h3>
              <p class="mt-2 max-w-md leading-7 text-ink/70">
                Âge, besoins, ville, langue et budget : uniquement ce qui aide à orienter votre
                recherche.
              </p>
            </li>

            <li
              appReveal
              [revealDelay]="150"
              class="app-reveal step-item relative max-w-xl pt-5 lg:ml-[35%]"
            >
              <span
                class="step-divider absolute left-0 top-0 h-px w-full bg-ink/15"
                aria-hidden="true"
              ></span>
              <span
                class="step-number inline-block font-serif text-6xl font-light leading-none text-primary md:text-7xl"
              >
                02
              </span>
              <h3 class="mt-3 text-xl font-semibold leading-snug text-ink">
                Nous vous proposons des profils
              </h3>
              <p class="mt-2 max-w-md leading-7 text-ink/70">
                Vous découvrez des psychologues et les raisons pour lesquelles leurs profils
                correspondent à vos préférences.
              </p>
            </li>

            <li
              appReveal
              [revealDelay]="300"
              class="app-reveal step-item relative max-w-xl pt-5 lg:ml-[15%]"
            >
              <span
                class="step-divider absolute left-0 top-0 h-px w-full bg-ink/15"
                aria-hidden="true"
              ></span>
              <span
                class="step-number inline-block font-serif text-6xl font-light leading-none text-primary md:text-7xl"
              >
                03
              </span>
              <h3 class="mt-3 text-xl font-semibold leading-snug text-ink">
                Vous réservez au cabinet
              </h3>
              <p class="mt-2 max-w-md leading-7 text-ink/70">
                Le psychologue confirme votre rendez-vous pour une consultation en présentiel.
              </p>
            </li>
          </ol>

          <a
            class="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-6 py-3 font-semibold text-ink transition-colors hover:bg-[#6d87a1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink lg:hidden"
            routerLink="/matching"
          >
            Commencer
          </a>

          <p class="mt-8 font-serif text-xl italic leading-relaxed text-ink/80 sm:text-2xl">
            Et si vous hésitez, vous pouvez simplement
            <a
              class="text-ink underline decoration-primary underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              routerLink="/psychologists"
              >parcourir les profils.</a
            >
          </p>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .step-divider {
        transform: scaleX(0);
        transform-origin: left;
        transition:
          transform 900ms ease-out,
          background-color 300ms ease-out;
        transition-delay: var(--reveal-delay, 0ms), 0ms;
      }

      .step-item.is-visible .step-divider {
        transform: scaleX(1);
      }

      .step-number {
        transition:
          transform 300ms ease-out,
          color 300ms ease-out;
      }

      .step-item:hover .step-number {
        transform: translateX(0.25rem);
        color: var(--color-ink);
      }

      .step-item:hover .step-divider {
        background-color: rgb(126 153 180 / 50%);
      }

      @media (prefers-reduced-motion: reduce) {
        .step-divider {
          transform: scaleX(1);
          transition: none;
        }

        .step-number {
          transform: none;
          transition: none;
        }
      }
    `,
  ],
})
export class HowItWorksComponent {}
