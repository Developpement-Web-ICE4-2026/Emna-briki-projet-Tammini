import { Component, DestroyRef, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EMPTY, catchError, distinctUntilChanged, filter, map, switchMap } from 'rxjs';
import { PsychologistService } from '../../core/services/psychologist.service';
import { LanguagePipe } from '../../shared/pipes/language.pipe';
import { TndPricePipe } from '../../shared/pipes/tnd-price.pipe';

@Component({
  selector: 'app-psychologist-profile-page',
  imports: [RouterLink, LanguagePipe, TndPricePipe],
  template: `
    <main class="min-h-[65vh] bg-[#F7F2EA] px-5 py-10 md:px-8 md:py-14">
      <div class="mx-auto max-w-5xl">
        <a
          class="inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-ink underline decoration-primary underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          routerLink="/psychologists"
          [queryParams]="route.snapshot.queryParams"
        >
          <span aria-hidden="true">←</span>
          Retour aux résultats
        </a>

        @if (psychologists.profileLoading()) {
          <div class="mt-7 grid gap-8 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm md:grid-cols-[minmax(14rem,0.8fr)_1.2fr] md:p-8" role="status" aria-label="Chargement du profil">
            <div class="aspect-[4/5] animate-pulse rounded-xl bg-soft-blue/50 motion-reduce:animate-none"></div>
            <div class="space-y-5 py-2">
              <div class="h-8 w-3/4 animate-pulse rounded bg-beige/60 motion-reduce:animate-none"></div>
              <div class="h-5 w-1/2 animate-pulse rounded bg-soft-blue/50 motion-reduce:animate-none"></div>
              <div class="h-24 animate-pulse rounded bg-lavender/35 motion-reduce:animate-none"></div>
              <div class="h-12 w-2/3 animate-pulse rounded-xl bg-sage/35 motion-reduce:animate-none"></div>
            </div>
          </div>
        } @else if (notFound()) {
          <section class="mt-8 rounded-2xl border border-ink/10 bg-white px-6 py-12 text-center" aria-labelledby="profile-not-found-heading">
            <p class="text-sm font-semibold tracking-[0.16em] text-primary">PROFIL INDISPONIBLE</p>
            <h1 id="profile-not-found-heading" class="mt-3 font-serif text-3xl font-medium text-ink">
              Profil introuvable
            </h1>
            <p class="mx-auto mt-3 max-w-lg text-sm leading-6 text-ink/70">
              Ce profil n'existe pas ou n'est plus disponible. Vous pouvez revenir aux résultats
              et découvrir d'autres psychologues.
            </p>
            <a
              class="mt-6 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-ink hover:bg-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              routerLink="/psychologists"
              [queryParams]="route.snapshot.queryParams"
            >
              Retour aux résultats
            </a>
          </section>
        } @else if (loadError()) {
          <section class="mt-8 rounded-2xl border border-blush bg-white px-6 py-10 text-center" role="alert">
            <h1 class="font-serif text-2xl font-medium text-ink">Le profil n'a pas pu être chargé</h1>
            <p class="mt-2 text-sm text-ink/70">Veuillez réessayer dans quelques instants.</p>
            <button
              class="mt-5 rounded-xl border border-ink/20 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-soft-blue/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              type="button"
              (click)="reload()"
            >
              Réessayer
            </button>
          </section>
        } @else if (psychologists.profile(); as profile) {
          <article class="mt-7 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
            <div class="grid md:grid-cols-[minmax(16rem,0.85fr)_1.15fr]">
              <div class="min-h-72 bg-soft-blue/35 md:min-h-full">
                @if (profile.photoUrl) {
                  <img
                    class="h-full max-h-[34rem] min-h-72 w-full object-cover"
                    [src]="profile.photoUrl"
                    [alt]="'Photo de ' + profile.firstName + ' ' + profile.lastName"
                  />
                } @else {
                  <div
                    class="flex h-full min-h-72 items-center justify-center font-serif text-7xl text-ink/60"
                    aria-hidden="true"
                  >
                    {{ profile.firstName.charAt(0) }}{{ profile.lastName.charAt(0) }}
                  </div>
                }
              </div>

              <div class="p-5 sm:p-8">
                <span class="inline-flex items-center gap-2 rounded-full bg-sage/45 px-3 py-1.5 text-sm font-semibold text-ink">
                  <svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7">
                    <path d="m3.5 8 3 3 6-6" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  Profil vérifié
                </span>
                <h1 class="mt-4 font-serif text-4xl font-medium leading-tight text-ink">
                  {{ profile.firstName }} {{ profile.lastName }}
                </h1>
                <p class="mt-2 text-ink/70">{{ profile.city || 'Ville non renseignée' }}</p>
                <p class="mt-1 text-sm leading-6 text-ink/70">
                  {{ profile.officeAddress || 'Adresse du cabinet non renseignée' }}
                </p>

                <dl class="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-[#F7F2EA] p-4">
                  <div>
                    <dt class="text-xs text-ink/60">Tarif par consultation</dt>
                    <dd class="mt-1 font-semibold text-ink">{{ profile.consultationPrice | tndPrice }}</dd>
                  </div>
                  <div>
                    <dt class="text-xs text-ink/60">Expérience</dt>
                    <dd class="mt-1 font-semibold text-ink">
                      {{ profile.experienceYears }} an{{ profile.experienceYears === 1 ? '' : 's' }}
                    </dd>
                  </div>
                </dl>

                <div class="mt-6">
                  <h2 class="text-sm font-semibold text-ink">Langues parlées</h2>
                  <p class="mt-2 text-sm leading-6 text-ink/75">
                    {{ profile.languages | language }}
                  </p>
                </div>

                <button
                  class="mt-7 w-full cursor-not-allowed rounded-xl bg-primary/45 px-5 py-3 font-semibold text-ink/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  type="button"
                  disabled
                  title="Bientôt disponible"
                  aria-describedby="booking-unavailable"
                >
                  Réserver un rendez-vous
                </button>
                <p id="booking-unavailable" class="mt-2 text-center text-xs text-ink/60">
                  Bientôt disponible
                </p>
              </div>
            </div>

            <div class="grid gap-8 border-t border-ink/10 p-5 sm:p-8 md:grid-cols-2">
              <section aria-labelledby="profile-biography-heading">
                <h2 id="profile-biography-heading" class="font-serif text-2xl font-medium text-ink">
                  Présentation
                </h2>
                <p class="mt-3 whitespace-pre-line text-sm leading-7 text-ink/75">
                  {{ profile.biography || 'Présentation non renseignée.' }}
                </p>
              </section>
              <section aria-labelledby="profile-diplomas-heading">
                <h2 id="profile-diplomas-heading" class="font-serif text-2xl font-medium text-ink">
                  Diplômes et qualifications
                </h2>
                <p class="mt-3 whitespace-pre-line text-sm leading-7 text-ink/75">
                  {{ profile.diplomas || 'Informations non renseignées.' }}
                </p>
              </section>
            </div>

            <div class="grid gap-8 border-t border-ink/10 p-5 sm:p-8 md:grid-cols-3">
              <section aria-labelledby="profile-specialties-heading">
                <h2 id="profile-specialties-heading" class="font-serif text-xl font-medium text-ink">
                  Spécialités
                </h2>
                @if (profile.specialties.length > 0) {
                  <ul class="mt-3 flex flex-wrap gap-2">
                    @for (specialty of profile.specialties; track specialty.id) {
                      <li class="rounded-full bg-lavender/45 px-3 py-1.5 text-xs font-medium text-ink">
                        {{ specialty.name }}
                      </li>
                    }
                  </ul>
                } @else {
                  <p class="mt-3 text-sm text-ink/65">Aucune spécialité renseignée.</p>
                }
              </section>

              <section aria-labelledby="profile-concerns-heading">
                <h2 id="profile-concerns-heading" class="font-serif text-xl font-medium text-ink">
                  Motifs accompagnés
                </h2>
                @if (profile.concerns.length > 0) {
                  <ul class="mt-3 flex flex-wrap gap-2">
                    @for (concern of profile.concerns; track concern.id) {
                      <li class="rounded-full bg-blush/45 px-3 py-1.5 text-xs font-medium text-ink">
                        {{ concern.name }}
                      </li>
                    }
                  </ul>
                } @else {
                  <p class="mt-3 text-sm text-ink/65">Aucun motif renseigné.</p>
                }
              </section>

              <section aria-labelledby="profile-ages-heading">
                <h2 id="profile-ages-heading" class="font-serif text-xl font-medium text-ink">
                  Public accompagné
                </h2>
                @if (profile.ageGroups.length > 0) {
                  <ul class="mt-3 flex flex-wrap gap-2">
                    @for (ageGroup of profile.ageGroups; track ageGroup.id) {
                      <li class="rounded-full bg-sage/40 px-3 py-1.5 text-xs font-medium text-ink">
                        {{ ageGroup.name }}
                      </li>
                    }
                  </ul>
                } @else {
                  <p class="mt-3 text-sm text-ink/65">Aucune tranche d'âge renseignée.</p>
                }
              </section>
            </div>
          </article>
        }
      </div>
    </main>
  `,
})
export class PsychologistProfilePageComponent {
  readonly route = inject(ActivatedRoute);
  readonly psychologists = inject(PsychologistService);
  private readonly destroyRef = inject(DestroyRef);

  readonly notFound = computed(() => this.psychologists.profileErrorStatus() === 404);
  readonly loadError = computed(() => {
    const status = this.psychologists.profileErrorStatus();
    return status !== null && status !== 404;
  });

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => params.get('id')),
        filter((id): id is string => id !== null),
        distinctUntilChanged(),
        switchMap((id) => this.psychologists.getById(id).pipe(catchError(() => EMPTY))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  reload(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.psychologists.getById(id).pipe(catchError(() => EMPTY)).subscribe();
    }
  }
}
