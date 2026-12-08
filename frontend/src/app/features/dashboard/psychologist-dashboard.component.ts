import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { PsychologistProfileService } from '../../core/services/psychologist-profile.service';
import { VerificationStatusPipe } from '../../shared/pipes/verification-status.pipe';
import { apiErrorMessage } from '../../shared/utils/api-error-message';

@Component({
  selector: 'app-psychologist-dashboard',
  imports: [RouterLink, VerificationStatusPipe],
  template: `
    <main class="space-y-6">
      <section class="rounded-2xl bg-white p-6 shadow-sm md:p-9">
        <p class="text-sm font-semibold tracking-wide text-ink/60">Votre espace psychologue</p>
        <h2 class="mt-2 font-serif text-3xl font-medium text-ink md:text-4xl">
          Bonjour {{ auth.currentUser()?.firstName }}.
        </h2>
        <p class="mt-3 max-w-2xl leading-7 text-ink/75">
          Prenez le temps de présenter votre pratique et les personnes que vous accompagnez.
        </p>
      </section>

      @if (error()) {
        <p class="rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
          {{ error() }}
        </p>
      }

      @if (profileService.loading()) {
        <section class="rounded-2xl bg-white p-6 text-sm text-ink/65 shadow-sm" role="status">
          Chargement de votre profil…
        </section>
      } @else if (profileService.profile(); as profile) {
        <div class="grid gap-5 md:grid-cols-2">
          <section class="rounded-2xl bg-white p-6 shadow-sm md:p-7">
            <div class="flex items-center justify-between gap-4">
              <h3 class="font-serif text-2xl font-medium text-ink">Complétion du profil</h3>
              <span class="font-semibold text-primary">{{ completionPercentage() }} %</span>
            </div>
            <div
              class="mt-4 h-3 overflow-hidden rounded-full bg-beige/60"
              role="progressbar"
              aria-label="Complétion du profil"
              aria-valuemin="0"
              aria-valuemax="100"
              [attr.aria-valuenow]="completionPercentage()"
            >
              <div
                class="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
                [style.width.%]="completionPercentage()"
              ></div>
            </div>
            <p class="mt-3 text-sm leading-6 text-ink/70">
              {{ completedItems() }} information{{ completedItems() === 1 ? '' : 's' }} essentielle{{ completedItems() === 1 ? '' : 's' }} sur 10.
            </p>
            <a
              class="mt-5 inline-flex rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/85"
              routerLink="/psychologist/profile"
            >
              Compléter mon profil
            </a>
          </section>

          <section
            class="rounded-2xl border p-6 shadow-sm md:p-7"
            [class.border-soft-blue]="profile.verificationStatus === 'EN_ATTENTE'"
            [class.bg-soft-blue/35]="profile.verificationStatus === 'EN_ATTENTE'"
            [class.border-sage]="profile.verificationStatus === 'VERIFIE'"
            [class.bg-sage/25]="profile.verificationStatus === 'VERIFIE'"
            [class.border-blush]="profile.verificationStatus === 'REFUSE'"
            [class.bg-blush/30]="profile.verificationStatus === 'REFUSE'"
            [class.border-beige]="profile.verificationStatus === 'A_COMPLETER'"
            [class.bg-beige/35]="profile.verificationStatus === 'A_COMPLETER'"
          >
            <p class="text-sm font-semibold text-ink/65">Vérification</p>
            <p class="mt-2 font-serif text-2xl font-medium text-ink">
              {{ profile.verificationStatus | verificationStatus }}
            </p>
            @if (profile.verificationComment) {
              <p class="mt-3 text-sm leading-6 text-ink/75">{{ profile.verificationComment }}</p>
            } @else {
              <p class="mt-3 text-sm leading-6 text-ink/75">
                Nous vous informerons ici de la suite donnée à votre dossier.
              </p>
            }
            @if (profile.verificationStatus !== 'VERIFIE') {
              <a class="mt-4 inline-block text-sm font-semibold text-ink underline underline-offset-4" routerLink="/psychologist/profile">
                Voir ou mettre à jour mon profil
              </a>
            }
          </section>
        </div>
      }
    </main>
  `,
})
export class PsychologistDashboardComponent {
  readonly auth = inject(AuthService);
  readonly profileService = inject(PsychologistProfileService);
  readonly error = signal<string | null>(null);

  readonly completedItems = computed(() => {
    const profile = this.profileService.profile();
    if (!profile) return 0;
    return [
      Boolean(profile.biography?.trim()),
      Boolean(profile.diplomas?.trim()),
      Boolean(profile.licenseNumber?.trim()),
      profile.consultationPrice !== null,
      Boolean(profile.city?.trim()),
      Boolean(profile.officeAddress?.trim()),
      profile.languages.length > 0,
      profile.specialties.length > 0,
      profile.concerns.length > 0,
      profile.ageGroups.length > 0,
    ].filter(Boolean).length;
  });
  readonly completionPercentage = computed(() => Math.round((this.completedItems() / 10) * 100));

  constructor() {
    this.profileService.load().subscribe({
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Impossible de charger votre profil. Réessayez.')),
    });
  }
}
