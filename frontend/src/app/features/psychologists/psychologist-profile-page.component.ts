import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EMPTY, catchError, distinctUntilChanged, filter, map, switchMap } from 'rxjs';
import { Availability } from '../../core/models/availability.model';
import { AppointmentService } from '../../core/services/appointment.service';
import { AvailabilityService } from '../../core/services/availability.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { ReviewService } from '../../core/services/review.service';
import { PsychologistService } from '../../core/services/psychologist.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { FavoriteButtonComponent } from '../../shared/components/favorite-button/favorite-button.component';
import { StarRatingComponent } from '../../shared/components/star-rating/star-rating.component';
import { LanguagePipe } from '../../shared/pipes/language.pipe';
import { TndPricePipe } from '../../shared/pipes/tnd-price.pipe';
import { apiErrorMessage } from '../../shared/utils/api-error-message';

interface AvailabilityDay {
  date: string;
  label: string;
  slots: Availability[];
}

@Component({
  selector: 'app-psychologist-profile-page',
  imports: [
    RouterLink,
    LanguagePipe,
    TndPricePipe,
    ConfirmDialogComponent,
    FavoriteButtonComponent,
    StarRatingComponent,
  ],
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
                @if (profile.reviewCount > 0) {
                  <app-star-rating
                    class="mt-2 block"
                    [value]="profile.averageRating ?? 0"
                    [count]="profile.reviewCount"
                  />
                } @else {
                  <p class="mt-2 text-sm text-ink/60">Aucun avis pour le moment.</p>
                }
                <div class="mt-2 flex flex-wrap items-start justify-between gap-3">
                  <p class="text-ink/70">{{ profile.city || 'Ville non renseignée' }}</p>
                  <app-favorite-button
                    [psychologistId]="profile.id"
                    [psychologistName]="profile.firstName + ' ' + profile.lastName"
                  />
                </div>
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
                  class="mt-7 w-full rounded-xl bg-primary px-5 py-3 font-semibold text-ink hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  type="button"
                  (click)="startBooking()"
                >
                  Réserver un rendez-vous
                </button>
                @if (bookingNotice()) {
                  <p class="mt-2 text-center text-sm text-ink/70" role="status">{{ bookingNotice() }}</p>
                }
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

          <section
            class="mt-8 scroll-mt-8 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-8"
            aria-labelledby="profile-reviews-heading"
          >
            <header>
              <p class="text-xs font-semibold tracking-[0.16em] text-primary">TÉMOIGNAGES</p>
              <h2 id="profile-reviews-heading" class="mt-2 font-serif text-3xl font-medium text-ink">
                Avis des patients
              </h2>
            </header>

            @if (reviews.publicError()) {
              <div class="mt-5 rounded-xl border border-blush bg-blush/25 p-4" role="alert">
                <p class="text-sm text-ink">{{ reviews.publicError() }}</p>
                <button
                  class="mt-3 rounded-lg border border-ink/20 px-3 py-2 text-sm font-semibold text-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-primary"
                  type="button"
                  (click)="reloadReviews()"
                >Réessayer</button>
              </div>
            }

            @if (reviews.publicLoading() && !reviews.publicReviews()) {
              <p class="mt-5 rounded-xl bg-[#F7F2EA] p-5 text-sm text-ink/70" role="status">
                Chargement des avis…
              </p>
            } @else if (reviews.publicReviews(); as reviewPage) {
              @if (reviewPage.items.length === 0) {
                <p class="mt-5 rounded-xl bg-[#F7F2EA] p-5 text-sm leading-6 text-ink/70">
                  Aucun avis n'a encore été publié pour ce profil.
                </p>
              } @else {
                <div class="mt-5 space-y-4">
                  @for (review of reviewPage.items; track review.id) {
                    <article class="border-t border-ink/10 pt-4">
                      <div class="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 class="font-semibold text-ink">{{ review.patientName }}</h3>
                          <app-star-rating class="mt-1 block" [value]="review.rating" />
                        </div>
                        <p class="text-sm text-ink/60">{{ formatReviewDate(review.createdAt) }}</p>
                      </div>
                      @if (review.comment) {
                        <p class="mt-3 whitespace-pre-line text-sm leading-6 text-ink/75">
                          {{ review.comment }}
                        </p>
                      }
                    </article>
                  }
                </div>
                @if (reviewPage.meta.page < reviewPage.meta.totalPages) {
                  <button
                    class="mt-5 rounded-xl border border-primary px-4 py-2.5 text-sm font-semibold text-ink hover:bg-soft-blue/35 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
                    type="button"
                    [disabled]="reviews.publicLoading()"
                    (click)="loadMoreReviews(reviewPage.meta.page + 1)"
                  >{{ reviews.publicLoading() ? 'Chargement…' : 'Voir plus' }}</button>
                }
              }
            }
          </section>

          <section
            id="available-slots"
            class="mt-8 scroll-mt-8 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:p-8"
            aria-labelledby="available-slots-heading"
          >
            <header>
              <p class="text-xs font-semibold tracking-[0.16em] text-primary">PRENDRE RENDEZ-VOUS</p>
              <h2 id="available-slots-heading" class="mt-2 font-serif text-3xl font-medium text-ink">
                Créneaux disponibles
              </h2>
              <p class="mt-2 text-sm leading-6 text-ink/70">
                Les disponibilités des 14 prochains jours sont affichées selon l'heure de Tunis.
              </p>
            </header>

            @if (bookingError()) {
              <p class="mt-5 rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
                {{ bookingError() }}
              </p>
            }
            @if (bookingSuccess()) {
              <p class="mt-5 rounded-xl border border-sage bg-sage/30 px-4 py-3 text-sm text-ink" role="status">
                {{ bookingSuccess() }}
              </p>
            }

            @if (slotsLoading()) {
              <p class="mt-6 rounded-xl bg-[#F7F2EA] p-5 text-sm text-ink/70" role="status">
                Chargement des disponibilités…
              </p>
            } @else if (slotsError()) {
              <div class="mt-6 rounded-xl border border-blush bg-blush/20 p-5" role="alert">
                <p class="text-sm text-ink/75">Les créneaux n'ont pas pu être chargés.</p>
                <button
                  class="mt-3 rounded-lg border border-ink/20 px-3 py-2 text-sm font-semibold text-ink hover:bg-white"
                  type="button"
                  (click)="reloadSlots()"
                >Réessayer</button>
              </div>
            } @else if (availabilityDays().length === 0) {
              <p class="mt-6 rounded-xl bg-[#F7F2EA] p-5 text-sm leading-6 text-ink/70">
                Aucun créneau n'est disponible pour les 14 prochains jours. Vous pourrez consulter
                de nouvelles disponibilités ultérieurement.
              </p>
            } @else {
              <div class="mt-6 space-y-6">
                @for (day of availabilityDays(); track day.date) {
                  <section class="border-t border-ink/10 pt-5" [attr.aria-label]="day.label">
                    <h3 class="font-serif text-xl font-medium capitalize text-ink">{{ day.label }}</h3>
                    <div class="mt-3 flex flex-wrap gap-3">
                      @for (slot of day.slots; track slot.id) {
                        <div class="flex items-center gap-3 rounded-xl bg-soft-blue/35 px-3 py-2">
                          <span class="text-sm font-semibold text-ink">
                            {{ slot.startTime }}–{{ slot.endTime }}
                          </span>
                          @if (!auth.isAuthenticated()) {
                            <button
                              class="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-ink hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-primary"
                              type="button"
                              (click)="goToLogin()"
                            >Se connecter pour réserver</button>
                          } @else if (auth.role() === 'PATIENT') {
                            <button
                              class="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-ink hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-primary"
                              type="button"
                              [disabled]="appointments.saving()"
                              (click)="requestBooking(slot)"
                            >Choisir ce créneau</button>
                          }
                        </div>
                      }
                    </div>
                  </section>
                }
              </div>
              @if (auth.isAuthenticated() && auth.role() !== 'PATIENT') {
                <p class="mt-6 rounded-xl bg-beige/35 px-4 py-3 text-sm text-ink/75" role="status">
                  La réservation de rendez-vous est réservée aux comptes patients.
                </p>
              }
            }
          </section>
        }
      </div>

      @if (selectedSlot(); as slot) {
        <app-confirm-dialog
          title="Confirmer votre demande ?"
          [message]="bookingConfirmationMessage(slot)"
          (confirmed)="confirmBooking()"
          (cancelled)="selectedSlot.set(null)"
        />
      }
    </main>
  `,
})
export class PsychologistProfilePageComponent {
  readonly route = inject(ActivatedRoute);
  readonly psychologists = inject(PsychologistService);
  readonly availabilityService = inject(AvailabilityService);
  readonly appointments = inject(AppointmentService);
  readonly auth = inject(AuthService);
  readonly reviews = inject(ReviewService);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly slotsLoading = signal(false);
  readonly slotsError = signal(false);
  readonly bookingNotice = signal('');
  readonly bookingError = signal('');
  readonly bookingSuccess = signal('');
  readonly selectedSlot = signal<Availability | null>(null);
  readonly availabilityDays = computed<AvailabilityDay[]>(() => {
    const groups = new Map<string, Availability[]>();
    for (const slot of this.availabilityService.items()) {
      const slots = groups.get(slot.date) ?? [];
      slots.push(slot);
      groups.set(slot.date, slots);
    }
    return [...groups.entries()].map(([date, slots]) => ({
      date,
      label: this.formatDay(date),
      slots,
    }));
  });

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
        map((id) => {
          this.loadSlots(id);
          this.loadReviews(id);
          return id;
        }),
        switchMap((id) => this.psychologists.getById(id).pipe(catchError(() => EMPTY))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  reloadReviews(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadReviews(id);
  }

  loadMoreReviews(page: number): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadReviews(id, page, true);
  }

  formatReviewDate(value: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      timeZone: 'Africa/Tunis',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(value));
  }

  startBooking(): void {
    this.bookingNotice.set('');
    if (!this.auth.isAuthenticated()) {
      this.goToLogin();
      return;
    }
    if (this.auth.role() !== 'PATIENT') {
      this.bookingNotice.set('La réservation de rendez-vous est réservée aux comptes patients.');
      return;
    }
    this.scrollToSlots();
  }

  goToLogin(): void {
    void this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
  }

  requestBooking(slot: Availability): void {
    if (!this.auth.isAuthenticated()) {
      this.goToLogin();
    } else if (this.auth.role() === 'PATIENT') {
      this.bookingError.set('');
      this.bookingSuccess.set('');
      this.selectedSlot.set(slot);
    }
  }

  bookingConfirmationMessage(slot: Availability): string {
    return `Envoyer une demande pour le ${this.formatDay(slot.date)} à ${slot.startTime} ? Le rendez-vous sera confirmé par le psychologue.`;
  }

  confirmBooking(): void {
    const slot = this.selectedSlot();
    if (!slot) return;
    this.selectedSlot.set(null);
    this.bookingError.set('');
    this.appointments.book(slot.id).subscribe({
      next: () => {
        const message = 'Votre demande a été envoyée. Le psychologue doit la confirmer avant que le rendez-vous soit définitif.';
        this.bookingSuccess.set(message);
        this.notifications.show(message);
      },
      error: (error: unknown) =>
        this.bookingError.set(apiErrorMessage(error, 'Impossible d’envoyer la demande. Ce créneau est peut-être déjà pris.')),
    });
  }

  reload(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.psychologists.getById(id).pipe(catchError(() => EMPTY)).subscribe();
    }
  }

  reloadSlots(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadSlots(id);
  }

  private loadSlots(psychologistId: string): void {
    const from = tunisDate(new Date());
    this.slotsLoading.set(true);
    this.slotsError.set(false);
    this.availabilityService
      .listPublic({ psychologistId, from, to: addDays(from, 14) })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.slotsLoading.set(false),
        error: () => {
          this.slotsLoading.set(false);
          this.slotsError.set(true);
        },
      });
  }

  private loadReviews(psychologistId: string, page = 1, append = false): void {
    this.reviews
      .loadForPsychologist(psychologistId, page, append)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  private formatDay(date: string): string {
    return new Intl.DateTimeFormat('fr-TN', {
      timeZone: 'Africa/Tunis',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date(`${date}T12:00:00+01:00`));
  }

  private scrollToSlots(): void {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('available-slots')?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }
}

function tunisDate(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Tunis',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values['year']}-${values['month']}-${values['day']}`;
}

function addDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}
