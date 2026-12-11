import { Component, input, output } from '@angular/core';
import { PsychologistSummary } from '../../core/models/psychologist.model';
import { LanguagePipe } from '../../shared/pipes/language.pipe';
import { TndPricePipe } from '../../shared/pipes/tnd-price.pipe';

@Component({
  selector: 'app-psychologist-card',
  imports: [LanguagePipe, TndPricePipe],
  template: `
    <article
      class="flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm transition-transform motion-safe:hover:-translate-y-1 motion-reduce:transform-none motion-reduce:transition-none"
    >
      @if (psychologist().photoUrl) {
        <img
          class="aspect-[16/10] w-full bg-soft-blue/40 object-cover"
          [src]="psychologist().photoUrl"
          [alt]="'Photo de ' + fullName()"
          loading="lazy"
        />
      } @else {
        <div
          class="flex aspect-[16/10] items-center justify-center bg-soft-blue/40 font-serif text-5xl text-ink/60"
          aria-hidden="true"
        >
          {{ initials() }}
        </div>
      }

      <div class="flex flex-1 flex-col p-5">
        <div class="flex items-start justify-between gap-3">
          <h2 class="font-serif text-2xl font-medium leading-tight text-ink">
            {{ fullName() }}
          </h2>
          <span
            class="inline-flex shrink-0 items-center gap-1 rounded-full bg-sage/45 px-2.5 py-1 text-xs font-semibold text-ink"
            aria-label="Profil vérifié"
          >
            <svg
              aria-hidden="true"
              class="h-3.5 w-3.5"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
            >
              <path d="m3.5 8 3 3 6-6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            Vérifié
          </span>
        </div>

        @if (score() !== null) {
          <span
            class="mt-3 w-fit rounded-full bg-lavender/55 px-3 py-1 text-sm font-semibold text-ink"
            [attr.aria-label]="'Compatibilité avec vos critères : ' + score() + ' %'"
          >{{ score() }} % de compatibilité</span>
        }

        <p class="mt-2 text-sm text-ink/70">
          {{ psychologist().city || 'Ville non renseignée' }}
        </p>

        @if (psychologist().specialties.length > 0) {
          <ul class="mt-4 flex flex-wrap gap-2" aria-label="Spécialités">
            @for (specialty of psychologist().specialties.slice(0, 3); track specialty.id) {
              <li class="rounded-full bg-lavender/45 px-3 py-1 text-xs font-medium text-ink">
                {{ specialty.name }}
              </li>
            }
          </ul>
        }

        <p class="mt-4 text-sm leading-6 text-ink/70">
          {{ psychologist().languages | language }}
        </p>

        @if (reasons().length > 0) {
          <section class="mt-4" aria-label="Pourquoi ce profil ?">
            <h3 class="text-sm font-semibold text-ink">Pourquoi ce profil ?</h3>
            <ul class="mt-2 space-y-1 text-sm text-ink/70">
              @for (reason of reasons(); track reason) {
                <li>{{ reason }}</li>
              }
            </ul>
          </section>
        }

        <div class="mt-auto flex items-end justify-between gap-3 pt-5">
          <p>
            <span class="block text-xs text-ink/60">Consultation</span>
            <span class="font-semibold text-ink">
              {{ psychologist().consultationPrice | tndPrice }}
            </span>
          </p>
          <button
            class="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
            type="button"
            (click)="viewProfile.emit(psychologist().id)"
          >
            Voir le profil
          </button>
        </div>
      </div>
    </article>
  `,
})
export class PsychologistCardComponent {
  readonly psychologist = input.required<PsychologistSummary>();
  readonly score = input<number | null>(null);
  readonly reasons = input<string[]>([]);
  readonly viewProfile = output<string>();

  fullName(): string {
    return `${this.psychologist().firstName} ${this.psychologist().lastName}`;
  }

  initials(): string {
    return `${this.psychologist().firstName.charAt(0)}${this.psychologist().lastName.charAt(0)}`;
  }
}
