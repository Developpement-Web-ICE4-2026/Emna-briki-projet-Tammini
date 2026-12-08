import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LanguageCode, PsychologistOwnProfile } from '../../core/models/psychologist.model';
import { AgeGroupService } from '../../core/services/age-group.service';
import { ConcernService } from '../../core/services/concern.service';
import { NotificationService } from '../../core/services/notification.service';
import { PsychologistProfileService } from '../../core/services/psychologist-profile.service';
import { SpecialtyService } from '../../core/services/specialty.service';
import { LanguagePipe } from '../../shared/pipes/language.pipe';
import { VerificationStatusPipe } from '../../shared/pipes/verification-status.pipe';
import { apiErrorMessage } from '../../shared/utils/api-error-message';
import { atLeastOneSelectedValidator } from '../../shared/validators/at-least-one-selected.validator';
import { priceRangeValidator } from '../../shared/validators/price-range.validator';
import { UnsavedChangesComponent } from '../../core/guards/unsaved-changes.guard';
import { forkJoin, switchMap, tap } from 'rxjs';

const languages: LanguageCode[] = ['AR', 'FR', 'EN'];

const missingFieldLabels: Record<string, string> = {
  biography: 'Présentation / biographie',
  diplomas: 'Diplômes',
  licenseNumber: 'Numéro d’enregistrement',
  consultationPrice: 'Tarif de consultation',
  city: 'Ville',
  officeAddress: 'Adresse du cabinet',
  languages: 'Au moins une langue',
  specialtyIds: 'Au moins une spécialité',
  concernIds: 'Au moins un motif d’accompagnement',
  ageGroupIds: 'Au moins une tranche d’âge',
};

@Component({
  selector: 'app-psychologist-profile-page',
  imports: [ReactiveFormsModule, LanguagePipe, VerificationStatusPipe],
  template: `
    <main class="space-y-6">
      @if (profileService.loading()) {
        <section class="rounded-2xl bg-white p-8 text-center text-ink/65 shadow-sm" role="status">
          Chargement de votre profil…
        </section>
      } @else {
        @if (profileService.profile(); as profile) {
          <section
            class="rounded-2xl border p-5 shadow-sm md:p-6"
            [class.border-soft-blue]="profile.verificationStatus === 'EN_ATTENTE'"
            [class.bg-soft-blue/35]="profile.verificationStatus === 'EN_ATTENTE'"
            [class.border-sage]="profile.verificationStatus === 'VERIFIE'"
            [class.bg-sage/25]="profile.verificationStatus === 'VERIFIE'"
            [class.border-blush]="profile.verificationStatus === 'REFUSE'"
            [class.bg-blush/30]="profile.verificationStatus === 'REFUSE'"
            [class.border-beige]="profile.verificationStatus === 'A_COMPLETER'"
            [class.bg-beige/35]="profile.verificationStatus === 'A_COMPLETER'"
          >
            <div class="flex flex-wrap items-center gap-3">
              <p class="text-sm font-semibold text-ink/65">État de votre profil</p>
              <span class="rounded-full bg-white/70 px-3 py-1 text-sm font-semibold text-ink">
                {{ profile.verificationStatus | verificationStatus }}
              </span>
            </div>
            @if (profile.verificationComment) {
              <p class="mt-3 text-sm leading-6 text-ink">
                <span class="font-semibold">Commentaire de l’administration :</span>
                {{ profile.verificationComment }}
              </p>
            }
          </section>
        }

        @if (error()) {
          <p class="rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
            {{ error() }}
          </p>
        }

        @if (referenceError()) {
          <p class="rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
            {{ referenceError() }}
          </p>
        }

        @if (missingFields().length > 0) {
          <section class="rounded-xl border border-blush bg-blush/30 p-4 text-ink" role="alert">
            <h2 class="font-semibold">Quelques informations sont encore nécessaires :</h2>
            <ul class="mt-2 list-inside list-disc space-y-1 text-sm">
              @for (label of missingFieldLabels(); track label) {
                <li>{{ label }}</li>
              }
            </ul>
          </section>
        }

        <form class="space-y-6" [formGroup]="form" (ngSubmit)="save()">
          <section class="space-y-4 rounded-2xl bg-white p-5 shadow-sm md:p-7">
            <div>
              <p class="text-xs font-semibold tracking-[0.16em] text-ink/55">01 · PRÉSENTATION</p>
              <h2 class="mt-1 font-serif text-2xl font-medium text-ink">Votre parcours, en quelques mots</h2>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="profile-biography">Biographie</label>
              <textarea
                id="profile-biography"
                class="w-full rounded-xl border border-ink/20 px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                [class.border-red-600]="isMissing('biography')"
                formControlName="biography"
                rows="5"
                maxlength="2000"
                aria-describedby="biography-help"
              ></textarea>
              <p id="biography-help" class="mt-1 text-xs text-ink/60">Maximum 2 000 caractères.</p>
              @if (form.controls.biography.touched && form.controls.biography.invalid) {
                <p class="mt-1 text-sm text-red-700">La biographie ne peut pas dépasser 2 000 caractères.</p>
              }
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="profile-photo">Photo (URL, facultative)</label>
              <input
                id="profile-photo"
                class="w-full rounded-xl border border-ink/20 px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                type="url"
                formControlName="photoUrl"
                placeholder="https://…"
              />
              @if (form.controls.photoUrl.touched && form.controls.photoUrl.invalid) {
                <p class="mt-1 text-sm text-red-700">Saisissez une URL commençant par http:// ou https://.</p>
              }
            </div>
          </section>

          <section class="space-y-4 rounded-2xl bg-white p-5 shadow-sm md:p-7">
            <div>
              <p class="text-xs font-semibold tracking-[0.16em] text-ink/55">02 · QUALIFICATIONS</p>
              <h2 class="mt-1 font-serif text-2xl font-medium text-ink">Vos qualifications</h2>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="profile-diplomas">Diplômes</label>
              <textarea
                id="profile-diplomas"
                class="w-full rounded-xl border border-ink/20 px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                [class.border-red-600]="isMissing('diplomas')"
                formControlName="diplomas"
                rows="3"
              ></textarea>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="profile-license">Numéro d’enregistrement professionnel</label>
              <input
                id="profile-license"
                class="w-full rounded-xl border border-ink/20 px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                [class.border-red-600]="isMissing('licenseNumber')"
                formControlName="licenseNumber"
                autocomplete="off"
              />
            </div>
            <div class="max-w-xs">
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="profile-experience">Années d’expérience</label>
              <input
                id="profile-experience"
                class="w-full rounded-xl border border-ink/20 px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                type="number"
                min="0"
                max="60"
                formControlName="experienceYears"
              />
              @if (form.controls.experienceYears.touched && form.controls.experienceYears.invalid) {
                <p class="mt-1 text-sm text-red-700">Saisissez un nombre entre 0 et 60.</p>
              }
            </div>
          </section>

          <section class="space-y-4 rounded-2xl bg-white p-5 shadow-sm md:p-7">
            <div>
              <p class="text-xs font-semibold tracking-[0.16em] text-ink/55">03 · CABINET ET TARIF</p>
              <h2 class="mt-1 font-serif text-2xl font-medium text-ink">Où vous rencontrer ?</h2>
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="profile-city">Ville</label>
              <input
                id="profile-city"
                class="w-full rounded-xl border border-ink/20 px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                [class.border-red-600]="isMissing('city')"
                formControlName="city"
                autocomplete="address-level2"
              />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="profile-address">Adresse du cabinet</label>
              <textarea
                id="profile-address"
                class="w-full rounded-xl border border-ink/20 px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                [class.border-red-600]="isMissing('officeAddress')"
                formControlName="officeAddress"
                rows="2"
                autocomplete="street-address"
              ></textarea>
            </div>
            <div class="max-w-xs">
              <label class="mb-1.5 block text-sm font-semibold text-ink" for="profile-price">Tarif par consultation (DT)</label>
              <input
                id="profile-price"
                class="w-full rounded-xl border border-ink/20 px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                [class.border-red-600]="isMissing('consultationPrice')"
                type="number"
                min="20"
                max="500"
                formControlName="consultationPrice"
              />
              @if (form.controls.consultationPrice.touched && form.controls.consultationPrice.invalid) {
                <p class="mt-1 text-sm text-red-700">Le tarif doit être compris entre 20 et 500 DT.</p>
              }
            </div>
          </section>

          <section class="space-y-6 rounded-2xl bg-white p-5 shadow-sm md:p-7">
            <div>
              <p class="text-xs font-semibold tracking-[0.16em] text-ink/55">04 · ACCOMPAGNEMENT</p>
              <h2 class="mt-1 font-serif text-2xl font-medium text-ink">Les personnes que vous accompagnez</h2>
            </div>
            <div>
              <h3 class="text-sm font-semibold text-ink">Langues</h3>
              <div class="mt-2 flex flex-wrap gap-2" [class.rounded-xl]="isMissing('languages')" [class.ring-2]="isMissing('languages')" [class.ring-blush]="isMissing('languages')">
                @for (language of availableLanguages; track language) {
                  <button
                    class="rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-primary"
                    [class.border-primary]="isSelected('languages', language)"
                    [class.bg-soft-blue/60]="isSelected('languages', language)"
                    [class.border-ink/20]="!isSelected('languages', language)"
                    [attr.aria-pressed]="isSelected('languages', language)"
                    type="button"
                    (click)="toggleLanguage(language)"
                  >
                    {{ language | language }}
                  </button>
                }
              </div>
              @if (form.controls.languages.touched && form.controls.languages.invalid) {
                <p class="mt-1 text-sm text-red-700">Sélectionnez au moins une langue.</p>
              }
            </div>
            <div>
              <h3 class="text-sm font-semibold text-ink">Spécialités</h3>
              <div class="mt-2 flex flex-wrap gap-2" [class.rounded-xl]="isMissing('specialtyIds')" [class.ring-2]="isMissing('specialtyIds')" [class.ring-blush]="isMissing('specialtyIds')">
                @for (specialty of specialtyService.specialties(); track specialty.id) {
                  <button
                    class="rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-primary"
                    [class.border-primary]="isSelected('specialtyIds', specialty.id)"
                    [class.bg-soft-blue/60]="isSelected('specialtyIds', specialty.id)"
                    [class.border-ink/20]="!isSelected('specialtyIds', specialty.id)"
                    [attr.aria-pressed]="isSelected('specialtyIds', specialty.id)"
                    type="button"
                    (click)="toggleSpecialty(specialty.id)"
                  >
                    {{ specialty.name }}
                  </button>
                }
              </div>
              @if (form.controls.specialtyIds.touched && form.controls.specialtyIds.invalid) {
                <p class="mt-1 text-sm text-red-700">Sélectionnez au moins une spécialité.</p>
              }
            </div>
            <div>
              <h3 class="text-sm font-semibold text-ink">Motifs d’accompagnement</h3>
              <div class="mt-3 space-y-4">
                @for (group of concernsByCategory(); track group.category.id) {
                  <fieldset>
                    <legend class="mb-2 text-sm font-medium text-ink/70">{{ group.category.name }}</legend>
                    <div class="flex flex-wrap gap-2">
                      @for (concern of group.concerns; track concern.id) {
                        <button
                          class="rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-primary"
                          [class.border-primary]="isSelected('concernIds', concern.id)"
                          [class.bg-soft-blue/60]="isSelected('concernIds', concern.id)"
                          [class.border-ink/20]="!isSelected('concernIds', concern.id)"
                          [attr.aria-pressed]="isSelected('concernIds', concern.id)"
                          type="button"
                          (click)="toggleConcern(concern.id)"
                        >
                          {{ concern.name }}
                        </button>
                      }
                    </div>
                  </fieldset>
                }
              </div>
              @if (form.controls.concernIds.touched && form.controls.concernIds.invalid) {
                <p class="mt-1 text-sm text-red-700">Sélectionnez au moins un motif.</p>
              }
            </div>
            <div>
              <h3 class="text-sm font-semibold text-ink">Tranches d’âge</h3>
              <div class="mt-2 flex flex-wrap gap-2" [class.rounded-xl]="isMissing('ageGroupIds')" [class.ring-2]="isMissing('ageGroupIds')" [class.ring-blush]="isMissing('ageGroupIds')">
                @for (ageGroup of ageGroupService.ageGroups(); track ageGroup.id) {
                  <button
                    class="rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-primary"
                    [class.border-primary]="isSelected('ageGroupIds', ageGroup.id)"
                    [class.bg-soft-blue/60]="isSelected('ageGroupIds', ageGroup.id)"
                    [class.border-ink/20]="!isSelected('ageGroupIds', ageGroup.id)"
                    [attr.aria-pressed]="isSelected('ageGroupIds', ageGroup.id)"
                    type="button"
                    (click)="toggleAgeGroup(ageGroup.id)"
                  >
                    {{ ageGroup.name }}
                  </button>
                }
              </div>
              @if (form.controls.ageGroupIds.touched && form.controls.ageGroupIds.invalid) {
                <p class="mt-1 text-sm text-red-700">Sélectionnez au moins une tranche d’âge.</p>
              }
            </div>
          </section>

          <div class="flex flex-wrap gap-3 pb-2">
            <button
              class="rounded-xl bg-ink px-5 py-3 font-semibold text-white transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              [disabled]="profileService.saving() || profileService.submitting()"
            >
              {{ profileService.saving() ? 'Enregistrement…' : 'Enregistrer' }}
            </button>
            <button
              class="rounded-xl bg-primary px-5 py-3 font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
              type="button"
              [disabled]="profileService.saving() || profileService.submitting()"
              (click)="submitForVerification()"
            >
              {{ profileService.submitting() ? 'Envoi…' : 'Soumettre pour vérification' }}
            </button>
          </div>
        </form>
      }
    </main>
  `,
})
export class PsychologistProfilePageComponent implements UnsavedChangesComponent {
  readonly profileService = inject(PsychologistProfileService);
  readonly specialtyService = inject(SpecialtyService);
  readonly concernService = inject(ConcernService);
  readonly ageGroupService = inject(AgeGroupService);
  private readonly notifications = inject(NotificationService);
  readonly availableLanguages = languages;
  readonly error = signal<string | null>(null);
  readonly referenceError = signal<string | null>(null);
  readonly missingFields = signal<string[]>([]);
  readonly missingFieldLabels = computed(() =>
    this.missingFields().map((field) => missingFieldLabels[field] ?? field),
  );
  readonly concernsByCategory = computed(() =>
    this.concernService.categories().map((category) => ({
      category,
      concerns: this.concernService.concerns().filter((concern) => concern.categoryId === category.id),
    })),
  );
  readonly form = new FormGroup({
    biography: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(2000)] }),
    photoUrl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.pattern(/^https?:\/\/\S+$/i)],
    }),
    diplomas: new FormControl('', { nonNullable: true }),
    licenseNumber: new FormControl('', { nonNullable: true }),
    experienceYears: new FormControl<number | null>(0, [Validators.min(0), Validators.max(60)]),
    consultationPrice: new FormControl<number | null>(null, [priceRangeValidator(20, 500)]),
    city: new FormControl('', { nonNullable: true }),
    officeAddress: new FormControl('', { nonNullable: true }),
    languages: new FormControl<LanguageCode[]>([], {
      nonNullable: true,
      validators: [atLeastOneSelectedValidator()],
    }),
    specialtyIds: new FormControl<string[]>([], {
      nonNullable: true,
      validators: [atLeastOneSelectedValidator()],
    }),
    concernIds: new FormControl<string[]>([], {
      nonNullable: true,
      validators: [atLeastOneSelectedValidator()],
    }),
    ageGroupIds: new FormControl<string[]>([], {
      nonNullable: true,
      validators: [atLeastOneSelectedValidator()],
    }),
  });

  constructor() {
    this.loadProfile();
    this.loadReferenceData();
  }

  canDeactivate(): boolean {
    return !this.form.dirty || window.confirm('Vos modifications ne sont pas enregistrées. Quitter cette page ?');
  }

  isMissing(field: string): boolean {
    return this.missingFields().includes(field);
  }

  isSelected(field: 'languages' | 'specialtyIds' | 'concernIds' | 'ageGroupIds', value: string): boolean {
    const selected: readonly string[] = this.form.controls[field].value;
    return selected.includes(value);
  }

  toggleLanguage(value: LanguageCode): void {
    this.toggleValue(this.form.controls.languages, value);
  }

  toggleSpecialty(value: string): void {
    this.toggleValue(this.form.controls.specialtyIds, value);
  }

  toggleConcern(value: string): void {
    this.toggleValue(this.form.controls.concernIds, value);
  }

  toggleAgeGroup(value: string): void {
    this.toggleValue(this.form.controls.ageGroupIds, value);
  }

  save(): void {
    if (this.hasInvalidScalarFields()) {
      this.markScalarFieldsTouched();
      return;
    }

    this.error.set(null);
    this.profileService.save(this.toUpdateInput()).subscribe({
      next: (profile) => {
        this.setForm(profile);
        this.notifications.show('Votre profil a été enregistré.');
      },
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Impossible d’enregistrer votre profil. Réessayez.')),
    });
  }

  submitForVerification(): void {
    if (this.hasInvalidScalarFields()) {
      this.markScalarFieldsTouched();
      this.error.set('Corrigez les champs signalés avant de soumettre votre profil.');
      return;
    }

    this.error.set(null);
    this.missingFields.set([]);
    this.profileService
      .save(this.toUpdateInput())
      .pipe(
        tap((profile) => this.setForm(profile)),
        switchMap(() => this.profileService.submit()),
      )
      .subscribe({
      next: (profile) => {
        this.setForm(profile);
        this.notifications.show('Votre profil a été soumis pour vérification.');
      },
      error: (error: unknown) => this.handleSubmitError(error),
      });
  }

  private loadProfile(): void {
    this.profileService.load().subscribe({
      next: (profile) => this.setForm(profile),
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Impossible de charger votre profil. Réessayez.')),
    });
  }

  private loadReferenceData(): void {
    forkJoin({
      specialties: this.specialtyService.list(),
      categories: this.concernService.listCategories(),
      concerns: this.concernService.list(),
      ageGroups: this.ageGroupService.list(),
    }).subscribe({
      error: (error: unknown) =>
        this.referenceError.set(apiErrorMessage(error, 'Les options d’accompagnement n’ont pas pu être chargées.')),
    });
  }

  private setForm(profile: PsychologistOwnProfile): void {
    this.form.reset({
      biography: profile.biography ?? '',
      photoUrl: profile.photoUrl ?? '',
      diplomas: profile.diplomas ?? '',
      licenseNumber: profile.licenseNumber ?? '',
      experienceYears: profile.experienceYears,
      consultationPrice: profile.consultationPrice,
      city: profile.city ?? '',
      officeAddress: profile.officeAddress ?? '',
      languages: [...profile.languages],
      specialtyIds: profile.specialties.map((specialty) => specialty.id),
      concernIds: profile.concerns.map((concern) => concern.id),
      ageGroupIds: profile.ageGroups.map((ageGroup) => ageGroup.id),
    });
    this.form.markAsPristine();
    this.missingFields.set([]);
  }

  private toUpdateInput() {
    const value = this.form.getRawValue();
    return {
      biography: value.biography.trim(),
      photoUrl: value.photoUrl.trim() || null,
      diplomas: value.diplomas.trim(),
      licenseNumber: value.licenseNumber.trim(),
      experienceYears: value.experienceYears ?? 0,
      consultationPrice: value.consultationPrice,
      city: value.city.trim(),
      officeAddress: value.officeAddress.trim(),
      languages: value.languages,
      specialtyIds: value.specialtyIds,
      concernIds: value.concernIds,
      ageGroupIds: value.ageGroupIds,
    };
  }

  private hasInvalidScalarFields(): boolean {
    return [
      this.form.controls.biography,
      this.form.controls.photoUrl,
      this.form.controls.experienceYears,
      this.form.controls.consultationPrice,
    ].some((control) => control.invalid);
  }

  private markScalarFieldsTouched(): void {
    this.form.controls.biography.markAsTouched();
    this.form.controls.photoUrl.markAsTouched();
    this.form.controls.experienceYears.markAsTouched();
    this.form.controls.consultationPrice.markAsTouched();
  }

  private handleSubmitError(error: unknown): void {
    if (error instanceof HttpErrorResponse && Array.isArray(error.error?.missingFields)) {
      this.missingFields.set(error.error.missingFields.filter((field: unknown): field is string =>
        typeof field === 'string',
      ));
      this.form.controls.languages.markAsTouched();
      this.form.controls.specialtyIds.markAsTouched();
      this.form.controls.concernIds.markAsTouched();
      this.form.controls.ageGroupIds.markAsTouched();
      this.error.set('Complétez les informations manquantes indiquées ci-dessous.');
      return;
    }

    this.error.set(apiErrorMessage(error, 'La soumission a échoué. Réessayez.'));
  }

  private toggleValue<T extends string>(control: FormControl<T[]>, value: T): void {
    const current = control.value;
    control.setValue(
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
    control.markAsDirty();
    control.markAsTouched();
  }
}
