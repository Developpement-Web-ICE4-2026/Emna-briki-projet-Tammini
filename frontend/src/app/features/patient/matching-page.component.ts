import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ConcernService } from '../../core/services/concern.service';
import { MatchingService } from '../../core/services/matching.service';
import {
  AvailabilityPreference,
  MatchingPreferencesInput,
} from '../../core/models/matching.model';
import { LanguageCode } from '../../core/models/psychologist.model';
import { Concern } from '../../core/models/reference-data.model';
import { NotificationService } from '../../core/services/notification.service';
import { apiErrorMessage } from '../../shared/utils/api-error-message';
import { atLeastOneSelectedValidator } from '../../shared/validators/at-least-one-selected.validator';
import { noWhitespaceValidator } from '../../shared/validators/no-whitespace.validator';

type BudgetRange = 'under-50' | '50-80' | '80-120' | 'over-120' | 'custom';

interface ConcernGroup {
  id: string;
  name: string;
  concerns: Concern[];
}

const budgetRanges: Array<{
  id: Exclude<BudgetRange, 'custom'>;
  label: string;
  min: number | null;
  max: number | null;
}> = [
  { id: 'under-50', label: 'Moins de 50 DT', min: null, max: 50 },
  { id: '50-80', label: 'Entre 50 et 80 DT', min: 50, max: 80 },
  { id: '80-120', label: 'Entre 80 et 120 DT', min: 80, max: 120 },
  { id: 'over-120', label: 'Plus de 120 DT', min: 120, max: null },
];

const availabilityOptions: Array<{ value: AvailabilityPreference; label: string }> = [
  { value: 'MORNING', label: 'Le matin' },
  { value: 'AFTERNOON', label: "L’après-midi" },
  { value: 'EVENING', label: 'Le soir' },
  { value: 'FLEXIBLE', label: 'Je suis flexible' },
];

const languageOptions: Array<{ value: LanguageCode; label: string }> = [
  { value: 'AR', label: 'Arabe' },
  { value: 'FR', label: 'Français' },
  { value: 'EN', label: 'Anglais' },
];

const budgetValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (control.get('budgetRange')?.value !== 'custom') return null;

  const minValue = control.get('budgetMin')?.value;
  const maxValue = control.get('budgetMax')?.value;
  const min = typeof minValue === 'number' ? minValue : null;
  const max = typeof maxValue === 'number' ? maxValue : null;
  if (min === null && max === null) return { budgetRequired: true };
  if (min !== null && max !== null && min > max) return { budgetReversed: true };
  return null;
};

@Component({
  selector: 'app-matching-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="space-y-6">
      <header>
        <p class="text-sm font-semibold tracking-wide text-ink/60">UN ACCOMPAGNEMENT À VOTRE RYTHME</p>
        <h2 class="mt-1 font-serif text-3xl font-medium text-ink">Trouvons un profil qui vous correspond</h2>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-ink/70">
          Quelques questions suffisent. Vos réponses restent privées et vous pourrez les modifier à tout moment.
        </p>
      </header>

      @if (error()) {
        <p class="rounded-xl border border-blush bg-blush/30 px-4 py-3 text-sm text-ink" role="alert">
          {{ error() }}
        </p>
      }
      @if (saved()) {
        <p class="rounded-xl border border-sage/60 bg-sage/25 px-4 py-3 text-sm text-ink" role="status">
          Vos réponses sont enregistrées. Vous pourrez les modifier à tout moment.
          <a class="ml-1 font-semibold underline underline-offset-2" routerLink="/matching/results">
            Voir les profils qui vous correspondent
          </a>
        </p>
      }

      @if (initialLoading()) {
        <p class="rounded-2xl bg-white p-8 text-center text-sm text-ink/70 shadow-sm" role="status">
          Préparation de votre questionnaire…
        </p>
      } @else {
        <section class="rounded-2xl bg-white p-5 shadow-sm md:p-8" aria-labelledby="matching-heading">
          <div class="mb-7">
            <div class="flex items-center justify-between gap-3">
              <p class="text-sm font-semibold text-ink">
                {{ isSummary() ? 'Récapitulatif' : 'Étape ' + (currentStep() + 1) + ' sur 6' }}
              </p>
              <span class="text-sm text-ink/65">{{ progressPercent() }} %</span>
            </div>
            <div
              class="mt-3 h-2 overflow-hidden rounded-full bg-soft-blue/50"
              role="progressbar"
              [attr.aria-valuenow]="progressPercent()"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-label="Progression du questionnaire"
            >
              <div class="h-full rounded-full bg-primary" [style.width.%]="progressPercent()"></div>
            </div>
            <ol class="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-ink/60 sm:grid-cols-6">
              @for (step of stepLabels; track step; let index = $index) {
                <li [attr.aria-current]="index === currentStep() && !isSummary() ? 'step' : null"
                    [class.font-semibold]="index === currentStep() && !isSummary()"
                    [class.text-ink]="index === currentStep() && !isSummary()">
                  {{ index + 1 }}. {{ step }}
                </li>
              }
            </ol>
          </div>

          <form [formGroup]="form" (ngSubmit)="save()" novalidate>
            @if (isSummary()) {
              <section aria-labelledby="matching-heading">
                <h3 id="matching-heading" class="font-serif text-2xl font-medium text-ink">
                  Vos réponses
                </h3>
                <dl class="mt-5 divide-y divide-ink/10">
                  <div class="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div><dt class="font-semibold text-ink">Âge</dt><dd class="mt-1 text-sm text-ink/70">{{ form.controls.age.value }} ans</dd></div>
                    <button class="text-sm font-semibold text-primary underline underline-offset-2" type="button" (click)="goToStep(0)">Modifier</button>
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div><dt class="font-semibold text-ink">Difficultés choisies</dt><dd class="mt-1 text-sm text-ink/70">{{ selectedConcernNames() }}</dd></div>
                    <button class="text-sm font-semibold text-primary underline underline-offset-2" type="button" (click)="goToStep(1)">Modifier</button>
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div><dt class="font-semibold text-ink">Langue préférée</dt><dd class="mt-1 text-sm text-ink/70">{{ languageLabel() }}</dd></div>
                    <button class="text-sm font-semibold text-primary underline underline-offset-2" type="button" (click)="goToStep(2)">Modifier</button>
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div><dt class="font-semibold text-ink">Ville</dt><dd class="mt-1 text-sm text-ink/70">{{ form.controls.city.value }}</dd></div>
                    <button class="text-sm font-semibold text-primary underline underline-offset-2" type="button" (click)="goToStep(3)">Modifier</button>
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div><dt class="font-semibold text-ink">Budget</dt><dd class="mt-1 text-sm text-ink/70">{{ budgetLabel() }}</dd></div>
                    <button class="text-sm font-semibold text-primary underline underline-offset-2" type="button" (click)="goToStep(4)">Modifier</button>
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div><dt class="font-semibold text-ink">Disponibilités préférées</dt><dd class="mt-1 text-sm text-ink/70">{{ availabilityLabel() }}</dd></div>
                    <button class="text-sm font-semibold text-primary underline underline-offset-2" type="button" (click)="goToStep(5)">Modifier</button>
                  </div>
                </dl>
                <p class="mt-5 text-sm leading-6 text-ink/70">
                  Ces réponses servent uniquement à rechercher des profils selon vos critères.
                </p>
              </section>
            } @else {
              <section [attr.aria-labelledby]="'step-heading-' + currentStep()">
                @switch (currentStep()) {
                  @case (0) {
                    <h3 id="step-heading-0" class="font-serif text-2xl font-medium text-ink">Quel âge avez-vous ?</h3>
                    <p class="mt-2 text-sm text-ink/70">Cette information aide à identifier les professionnels qui accompagnent votre tranche d’âge.</p>
                    <div class="mt-5 max-w-xs">
                      <label class="mb-1.5 block text-sm font-semibold text-ink" for="matching-age">Votre âge</label>
                      <div class="flex items-center gap-3">
                        <input id="matching-age" class="w-full rounded-xl border border-ink/20 px-3 py-2.5 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" type="number" min="0" max="120" formControlName="age" />
                        <span class="text-sm text-ink/70">ans</span>
                      </div>
                      @if (form.controls.age.touched && form.controls.age.invalid) {
                        <p class="mt-1 text-sm text-red-700" role="alert">Entrez un âge entre 0 et 120 ans.</p>
                      }
                    </div>
                  }
                  @case (1) {
                    <h3 id="step-heading-1" class="font-serif text-2xl font-medium text-ink">Qu’aimeriez-vous aborder ?</h3>
                    <p class="mt-2 text-sm text-ink/70">Choisissez au moins un sujet. Vous pourrez préciser vos besoins plus tard avec le professionnel.</p>
                    @if (concernGroups().length === 0) {
                      <p class="mt-5 rounded-xl bg-beige/30 p-4 text-sm text-ink/70">Aucun sujet n’est disponible pour le moment.</p>
                    } @else {
                      <div class="mt-5 space-y-6">
                        @for (group of concernGroups(); track group.id) {
                          <fieldset>
                            <legend class="mb-3 font-semibold text-ink">{{ group.name }}</legend>
                            <div class="flex flex-wrap gap-2">
                              @for (concern of group.concerns; track concern.id) {
                                <button
                                  class="rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none"
                                  [class.border-primary]="isConcernSelected(concern.id)"
                                  [class.bg-soft-blue/70]="isConcernSelected(concern.id)"
                                  [class.text-ink]="true"
                                  [class.border-ink/20]="!isConcernSelected(concern.id)"
                                  [class.bg-white]="!isConcernSelected(concern.id)"
                                  type="button"
                                  [attr.aria-pressed]="isConcernSelected(concern.id)"
                                  (click)="toggleConcern(concern.id)"
                                >{{ concern.name }}</button>
                              }
                            </div>
                          </fieldset>
                        }
                      </div>
                    }
                    @if (form.controls.concernIds.touched && form.controls.concernIds.hasError('atLeastOneSelected')) {
                      <p class="mt-4 text-sm text-red-700" role="alert">Choisissez au moins un sujet pour continuer.</p>
                    }
                  }
                  @case (2) {
                    <h3 id="step-heading-2" class="font-serif text-2xl font-medium text-ink">Dans quelle langue souhaitez-vous échanger ?</h3>
                    <p class="mt-2 text-sm text-ink/70">Choisissez la langue que vous préférez utiliser pendant vos séances.</p>
                    <fieldset class="mt-5 grid gap-3 sm:grid-cols-3">
                      <legend class="sr-only">Langue préférée</legend>
                      @for (language of languageOptions; track language.value) {
                        <label class="flex cursor-pointer items-center gap-3 rounded-xl border border-ink/15 p-4 hover:bg-beige/20 has-checked:border-primary has-checked:bg-soft-blue/35">
                          <input class="h-4 w-4 accent-primary" type="radio" formControlName="preferredLanguage" [value]="language.value" />
                          <span class="font-medium text-ink">{{ language.label }}</span>
                        </label>
                      }
                    </fieldset>
                  }
                  @case (3) {
                    <h3 id="step-heading-3" class="font-serif text-2xl font-medium text-ink">Dans quelle ville cherchez-vous ?</h3>
                    <p class="mt-2 text-sm text-ink/70">Indiquez votre ville de résidence ou celle où vous souhaitez consulter.</p>
                    <div class="mt-5 max-w-md">
                      <label class="mb-1.5 block text-sm font-semibold text-ink" for="matching-city">Ville</label>
                      <input id="matching-city" class="w-full rounded-xl border border-ink/20 px-3 py-2.5 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" type="text" maxlength="100" autocomplete="address-level2" formControlName="city" />
                      @if (form.controls.city.touched && form.controls.city.invalid) {
                        <p class="mt-1 text-sm text-red-700" role="alert">Renseignez une ville.</p>
                      }
                    </div>
                  }
                  @case (4) {
                    <h3 id="step-heading-4" class="font-serif text-2xl font-medium text-ink">Quel budget prévoyez-vous par séance ?</h3>
                    <p class="mt-2 text-sm text-ink/70">Choisissez la tranche qui correspond le mieux à votre budget.</p>
                    <fieldset class="mt-5 grid gap-3 sm:grid-cols-2">
                      <legend class="sr-only">Tranche de budget</legend>
                      @for (range of budgetRanges; track range.id) {
                        <label class="flex cursor-pointer items-center gap-3 rounded-xl border border-ink/15 p-4 hover:bg-beige/20 has-checked:border-primary has-checked:bg-soft-blue/35">
                          <input class="h-4 w-4 accent-primary" type="radio" formControlName="budgetRange" [value]="range.id" />
                          <span class="font-medium text-ink">{{ range.label }}</span>
                        </label>
                      }
                      @if (showCustomBudget()) {
                        <label class="flex cursor-pointer items-center gap-3 rounded-xl border border-ink/15 p-4 hover:bg-beige/20 has-checked:border-primary has-checked:bg-soft-blue/35">
                          <input class="h-4 w-4 accent-primary" type="radio" formControlName="budgetRange" value="custom" />
                          <span class="font-medium text-ink">Autre tranche</span>
                        </label>
                      }
                    </fieldset>
                    @if (form.controls.budgetRange.value === 'custom') {
                      <div class="mt-4 grid gap-4 sm:grid-cols-2">
                        <div>
                          <label class="mb-1.5 block text-sm font-semibold text-ink" for="matching-budget-min">Budget minimum (DT)</label>
                          <input id="matching-budget-min" class="w-full rounded-xl border border-ink/20 px-3 py-2.5 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" type="number" min="0" formControlName="budgetMin" />
                        </div>
                        <div>
                          <label class="mb-1.5 block text-sm font-semibold text-ink" for="matching-budget-max">Budget maximum (DT)</label>
                          <input id="matching-budget-max" class="w-full rounded-xl border border-ink/20 px-3 py-2.5 text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" type="number" min="0" formControlName="budgetMax" />
                        </div>
                      </div>
                    }
                    @if (form.touched && form.hasError('budgetRequired')) {
                      <p class="mt-2 text-sm text-red-700" role="alert">Indiquez au moins une borne de budget.</p>
                    } @else if (form.touched && form.hasError('budgetReversed')) {
                      <p class="mt-2 text-sm text-red-700" role="alert">Le budget minimum doit être inférieur ou égal au maximum.</p>
                    }
                  }
                  @case (5) {
                    <h3 id="step-heading-5" class="font-serif text-2xl font-medium text-ink">Quand êtes-vous généralement disponible ?</h3>
                    <p class="mt-2 text-sm text-ink/70">Sélectionnez une ou plusieurs périodes, ou choisissez « flexible ».</p>
                    <fieldset class="mt-5 grid gap-3 sm:grid-cols-2">
                      <legend class="sr-only">Périodes de disponibilité</legend>
                      @for (option of availabilityOptions; track option.value) {
                        <button
                          class="rounded-xl border px-4 py-3 text-left font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          [class.border-primary]="isAvailabilitySelected(option.value)"
                          [class.bg-sage/35]="isAvailabilitySelected(option.value)"
                          [class.border-ink/20]="!isAvailabilitySelected(option.value)"
                          [class.bg-white]="!isAvailabilitySelected(option.value)"
                          type="button"
                          [attr.aria-pressed]="isAvailabilitySelected(option.value)"
                          (click)="toggleAvailability(option.value)"
                        >{{ option.label }}</button>
                      }
                    </fieldset>
                    @if (form.controls.selectedAvailability.touched && form.controls.selectedAvailability.invalid) {
                      <p class="mt-3 text-sm text-red-700" role="alert">Choisissez au moins une période.</p>
                    }
                  }
                }
              </section>
            }

            <div class="mt-8 flex flex-wrap justify-between gap-3 border-t border-ink/10 pt-5">
              <button
                class="rounded-xl border border-ink/20 px-5 py-2.5 text-sm font-semibold text-ink hover:bg-beige/25 focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40"
                type="button"
                [disabled]="currentStep() === 0"
                (click)="previous()"
              >Précédent</button>
              @if (isSummary()) {
                <button
                  class="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-ink hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-60"
                  type="submit"
                  [disabled]="matchingService.savingPreferences()"
                >{{ matchingService.savingPreferences() ? 'Enregistrement…' : 'Enregistrer mes réponses' }}</button>
              } @else {
                <button
                  class="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-ink hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  type="button"
                  (click)="next()"
                >{{ currentStep() === 5 ? 'Vérifier mes réponses' : 'Continuer' }}</button>
              }
            </div>
          </form>
        </section>
      }
    </main>
  `,
})
export class MatchingPageComponent {
  private readonly concernService = inject(ConcernService);
  private readonly notifications = inject(NotificationService);
  readonly matchingService = inject(MatchingService);

  readonly currentStep = signal(0);
  readonly referenceLoading = signal(true);
  readonly error = signal<string | null>(null);
  readonly saved = signal(false);
  readonly showCustomBudget = signal(false);
  readonly budgetRanges = budgetRanges;
  readonly languageOptions = languageOptions;
  readonly availabilityOptions = availabilityOptions;
  readonly stepLabels = ['Âge', 'Sujets', 'Langue', 'Ville', 'Budget', 'Disponibilités'];
  readonly isSummary = computed(() => this.currentStep() === 6);
  readonly progressPercent = computed(() =>
    this.isSummary() ? 100 : Math.round(((this.currentStep() + 1) / 6) * 100),
  );
  readonly initialLoading = computed(
    () => this.referenceLoading() || this.matchingService.loadingPreferences(),
  );
  readonly concernGroups = computed<ConcernGroup[]>(() => {
    const categories = new Map(
      this.concernService.categories().map((category) => [category.id, category.name]),
    );
    const groups = new Map<string, ConcernGroup>();

    for (const concern of this.concernService.concerns()) {
      const categoryId = concern.categoryId;
      const group = groups.get(categoryId) ?? {
        id: categoryId,
        name: categories.get(categoryId) ?? concern.category.name,
        concerns: [],
      };
      group.concerns.push(concern);
      groups.set(categoryId, group);
    }

    return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  });
  readonly selectedConcernNames = computed(() => {
    const selectedIds = new Set(this.form.controls.concernIds.value);
    return this.concernService
      .concerns()
      .filter((concern) => selectedIds.has(concern.id))
      .map((concern) => concern.name)
      .join(', ');
  });

  readonly form = new FormGroup(
    {
      age: new FormControl<number | null>(null, [
        Validators.required,
        Validators.min(0),
        Validators.max(120),
      ]),
      concernIds: new FormControl<string[]>([], {
        nonNullable: true,
        validators: [atLeastOneSelectedValidator()],
      }),
      preferredLanguage: new FormControl<LanguageCode>('FR', { nonNullable: true }),
      city: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, noWhitespaceValidator, Validators.maxLength(100)],
      }),
      budgetRange: new FormControl<BudgetRange>('50-80', { nonNullable: true }),
      budgetMin: new FormControl<number | null>(null, [Validators.min(0)]),
      budgetMax: new FormControl<number | null>(null, [Validators.min(0)]),
      selectedAvailability: new FormControl<AvailabilityPreference[]>([], {
        nonNullable: true,
        validators: [atLeastOneSelectedValidator()],
      }),
    },
    { validators: budgetValidator },
  );

  constructor() {
    this.loadReferenceData();
    this.loadPreferences();
  }

  next(): void {
    const control = [
      this.form.controls.age,
      this.form.controls.concernIds,
      this.form.controls.preferredLanguage,
      this.form.controls.city,
      this.form.controls.budgetRange,
      this.form.controls.selectedAvailability,
    ][this.currentStep()];
    control?.markAsTouched();

    if (this.currentStep() === 4) {
      this.form.updateValueAndValidity();
      this.form.markAsTouched();
    }
    if (
      control?.invalid ||
      (this.currentStep() === 4 &&
        (this.form.hasError('budgetRequired') || this.form.hasError('budgetReversed')))
    ) return;
    this.error.set(null);
    this.saved.set(false);
    this.currentStep.update((step) => Math.min(step + 1, 6));
  }

  previous(): void {
    this.error.set(null);
    this.saved.set(false);
    this.currentStep.update((step) => Math.max(step - 1, 0));
  }

  goToStep(step: number): void {
    this.error.set(null);
    this.saved.set(false);
    this.currentStep.set(step);
  }

  toggleConcern(id: string): void {
    const selected = this.form.controls.concernIds.value;
    this.form.controls.concernIds.setValue(
      selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
    );
    this.form.controls.concernIds.markAsTouched();
    this.saved.set(false);
  }

  isConcernSelected(id: string): boolean {
    return this.form.controls.concernIds.value.includes(id);
  }

  toggleAvailability(value: AvailabilityPreference): void {
    const selected = this.form.controls.selectedAvailability.value;
    let next: AvailabilityPreference[];
    if (value === 'FLEXIBLE') {
      next = selected.includes(value) ? [] : ['FLEXIBLE'];
    } else if (selected.includes(value)) {
      next = selected.filter((item) => item !== value);
    } else {
      next = [...selected.filter((item) => item !== 'FLEXIBLE'), value];
    }
    this.form.controls.selectedAvailability.setValue(next);
    this.form.controls.selectedAvailability.markAsTouched();
    this.saved.set(false);
  }

  isAvailabilitySelected(value: AvailabilityPreference): boolean {
    return this.form.controls.selectedAvailability.value.includes(value);
  }

  save(): void {
    this.form.markAllAsTouched();
    this.form.updateValueAndValidity();
    if (this.form.invalid) return;

    const budget = this.budgetValues();
    const age = this.form.controls.age.value;
    if (age === null) return;
    const input: MatchingPreferencesInput = {
      age,
      concernIds: this.form.controls.concernIds.value,
      preferredLanguage: this.form.controls.preferredLanguage.value,
      city: this.form.controls.city.value.trim(),
      ...budget,
      selectedAvailability: this.form.controls.selectedAvailability.value,
    };

    this.error.set(null);
    this.matchingService.savePreferences(input).subscribe({
      next: () => {
        this.saved.set(true);
        this.notifications.show('Vos réponses de matching ont été enregistrées.');
      },
      error: (error: unknown) =>
        this.error.set(apiErrorMessage(error, 'Impossible d’enregistrer vos réponses. Réessayez.')),
    });
  }

  languageLabel(): string {
    return languageOptions.find(
      (option) => option.value === this.form.controls.preferredLanguage.value,
    )?.label ?? '';
  }

  budgetLabel(): string {
    if (this.form.controls.budgetRange.value === 'custom') {
      const min = this.form.controls.budgetMin.value;
      const max = this.form.controls.budgetMax.value;
      return `${min === null ? 'Sans minimum' : `${min} DT`} – ${max === null ? 'sans maximum' : `${max} DT`}`;
    }
    return budgetRanges.find((range) => range.id === this.form.controls.budgetRange.value)?.label ?? '';
  }

  availabilityLabel(): string {
    return this.form.controls.selectedAvailability.value
      .map((value) => availabilityOptions.find((option) => option.value === value)?.label)
      .filter((label): label is string => Boolean(label))
      .join(', ');
  }

  private loadReferenceData(): void {
    forkJoin({
      categories: this.concernService.listCategories(),
      concerns: this.concernService.listConcerns(),
    }).subscribe({
      next: () => this.referenceLoading.set(false),
      error: (error: unknown) => {
        this.referenceLoading.set(false);
        this.error.set(apiErrorMessage(error, 'Impossible de charger les sujets. Réessayez.'));
      },
    });
  }

  private loadPreferences(): void {
    this.matchingService.loadPreferences().subscribe({
      next: (preferences) => this.applyPreferences(preferences),
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 404) return;
        this.error.set(apiErrorMessage(error, 'Impossible de charger vos réponses enregistrées.'));
      },
    });
  }

  private applyPreferences(preferences: {
    age: number | null;
    concernIds: string[];
    preferredLanguage: LanguageCode | null;
    city: string | null;
    budgetMin: number | null;
    budgetMax: number | null;
    selectedAvailability: AvailabilityPreference[];
  }): void {
    const preset = budgetRanges.find(
      (range) => range.min === preferences.budgetMin && range.max === preferences.budgetMax,
    );
    const useCustom = !preset;
    this.showCustomBudget.set(useCustom);
    this.form.patchValue({
      age: preferences.age,
      concernIds: preferences.concernIds,
      preferredLanguage: preferences.preferredLanguage ?? 'FR',
      city: preferences.city ?? '',
      budgetRange: preset?.id ?? 'custom',
      budgetMin: useCustom ? preferences.budgetMin : null,
      budgetMax: useCustom ? preferences.budgetMax : null,
      selectedAvailability: preferences.selectedAvailability,
    });
  }

  private budgetValues(): Pick<MatchingPreferencesInput, 'budgetMin' | 'budgetMax'> {
    const range = this.form.controls.budgetRange.value;
    if (range === 'custom') {
      return {
        budgetMin: this.form.controls.budgetMin.value,
        budgetMax: this.form.controls.budgetMax.value,
      };
    }
    const selected = budgetRanges.find((item) => item.id === range);
    return { budgetMin: selected?.min ?? null, budgetMax: selected?.max ?? null };
  }
}
