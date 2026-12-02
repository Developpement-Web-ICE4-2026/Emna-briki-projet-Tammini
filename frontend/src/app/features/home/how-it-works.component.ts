import { Component } from '@angular/core';

@Component({
  selector: 'app-how-it-works',
  template: `
    <section class="bg-white px-5 py-20 md:px-8 md:py-28" aria-labelledby="steps-heading">
      <div class="mx-auto grid max-w-7xl gap-12 lg:grid-cols-12 lg:gap-8">
        <div class="max-w-sm lg:col-span-4">
          <p class="text-sm font-semibold tracking-[0.16em] text-ink/65">
            COMMENT ÇA MARCHE
          </p>
          <h2
            id="steps-heading"
            class="mt-4 font-serif text-4xl font-light leading-tight text-ink md:text-5xl"
          >
            Un premier pas, simplement.
          </h2>
        </div>

        <ol class="grid gap-x-8 gap-y-10 lg:col-span-8 lg:grid-cols-12">
          <li class="border-t border-ink/20 pt-5 lg:col-span-9 lg:col-start-1">
            <span class="font-serif text-6xl font-light leading-none text-primary md:text-7xl"
              >01</span
            >
            <h3 class="mt-4 max-w-md text-xl font-semibold leading-snug text-ink">
              Vous répondez à quelques questions
            </h3>
            <p class="mt-2 max-w-md leading-7 text-ink/75">
              Âge, besoins, ville, langue et budget : uniquement ce qui aide à orienter votre
              recherche.
            </p>
          </li>

          <li class="border-t border-ink/20 pt-5 lg:col-span-9 lg:col-start-4">
            <span class="font-serif text-6xl font-light leading-none text-primary md:text-7xl"
              >02</span
            >
            <h3 class="mt-4 max-w-md text-xl font-semibold leading-snug text-ink">
              Nous vous proposons des profils
            </h3>
            <p class="mt-2 max-w-md leading-7 text-ink/75">
              Vous découvrez des psychologues et les raisons pour lesquelles leurs profils
              correspondent à vos préférences.
            </p>
          </li>

          <li class="border-t border-ink/20 pt-5 lg:col-span-9 lg:col-start-2">
            <span class="font-serif text-6xl font-light leading-none text-primary md:text-7xl"
              >03</span
            >
            <h3 class="mt-4 max-w-md text-xl font-semibold leading-snug text-ink">
              Vous réservez au cabinet
            </h3>
            <p class="mt-2 max-w-md leading-7 text-ink/75">
              Le psychologue confirme votre rendez-vous pour une consultation en présentiel.
            </p>
          </li>
        </ol>
      </div>
    </section>
  `,
})
export class HowItWorksComponent {}
