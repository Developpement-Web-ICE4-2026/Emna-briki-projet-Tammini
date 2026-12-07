import { HttpErrorResponse } from '@angular/common/http';
import { Component, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { RegisterRequest } from '../../../core/models/auth.model';
import { AuthService } from '../../../core/services/auth.service';
import { matchPasswordsValidator } from '../../../shared/validators/match-passwords.validator';
import { passwordStrengthValidator } from '../../../shared/validators/password-strength.validator';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  template: `
    <div class="bg-soft-blue/30 px-5 py-12 md:py-16" [class.auth-page-child]="embedded">
      <section
        class="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-sm md:p-10"
        [class.auth-page-child-card]="embedded"
      >
        <p class="text-sm font-semibold tracking-wide text-ink/65">Un premier pas, simplement</p>
        <h1 class="mt-2 font-serif text-4xl font-medium text-ink">Créer un compte</h1>
        <p class="mt-3 leading-7 text-ink/70">
          Choisissez l'espace qui correspond à votre démarche.
        </p>

        <fieldset class="mt-7">
          <legend class="mb-3 text-sm font-semibold text-ink">Je souhaite…</legend>
          <div class="grid gap-3 sm:grid-cols-2">
            <button
              class="rounded-xl border border-ink/15 px-4 py-4 text-left transition hover:bg-soft-blue/30"
              [class.bg-primary]="accountType() === 'PATIENT'"
              [class.font-semibold]="accountType() === 'PATIENT'"
              [attr.aria-pressed]="accountType() === 'PATIENT'"
              type="button"
              (click)="accountType.set('PATIENT')"
            >
              Je cherche un psychologue
            </button>
            <button
              class="rounded-xl border border-ink/15 px-4 py-4 text-left transition hover:bg-sage/30"
              [class.bg-sage]="accountType() === 'PSYCHOLOGIST'"
              [class.font-semibold]="accountType() === 'PSYCHOLOGIST'"
              [attr.aria-pressed]="accountType() === 'PSYCHOLOGIST'"
              type="button"
              (click)="accountType.set('PSYCHOLOGIST')"
            >
              Je suis psychologue
            </button>
          </div>
        </fieldset>

        @if (successMessage()) {
          <p
            class="mt-6 rounded-xl border border-sage bg-sage/25 px-4 py-3 text-sm text-ink"
            role="status"
          >
            {{ successMessage() }}
          </p>
        }
        @if (errorMessage()) {
          <p
            class="mt-6 rounded-xl border border-blush bg-blush/40 px-4 py-3 text-sm text-ink"
            role="alert"
          >
            {{ errorMessage() }}
          </p>
        }

        <form class="mt-7 space-y-5" [formGroup]="form" (ngSubmit)="submit()">
          <div class="grid gap-5 sm:grid-cols-2">
            <div>
              <label class="mb-2 block text-sm font-semibold text-ink" for="register-first-name">
                Prénom
              </label>
              <input
                class="w-full rounded-xl border border-ink/20 px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                id="register-first-name"
                autocomplete="given-name"
                formControlName="firstName"
              />
              @if (form.controls.firstName.touched && form.controls.firstName.invalid) {
                <p class="mt-1 text-sm text-red-700">Le prénom est obligatoire.</p>
              }
            </div>
            <div>
              <label class="mb-2 block text-sm font-semibold text-ink" for="register-last-name">
                Nom
              </label>
              <input
                class="w-full rounded-xl border border-ink/20 px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                id="register-last-name"
                autocomplete="family-name"
                formControlName="lastName"
              />
              @if (form.controls.lastName.touched && form.controls.lastName.invalid) {
                <p class="mt-1 text-sm text-red-700">Le nom est obligatoire.</p>
              }
            </div>
          </div>

          <div>
            <label class="mb-2 block text-sm font-semibold text-ink" for="register-email">
              Adresse e-mail
            </label>
            <input
              class="w-full rounded-xl border border-ink/20 px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              id="register-email"
              type="email"
              autocomplete="email"
              formControlName="email"
            />
            @if (form.controls.email.touched && form.controls.email.hasError('required')) {
              <p class="mt-1 text-sm text-red-700">L'adresse e-mail est obligatoire.</p>
            } @else if (form.controls.email.touched && form.controls.email.hasError('email')) {
              <p class="mt-1 text-sm text-red-700">Saisissez une adresse e-mail valide.</p>
            }
          </div>

          <div class="grid gap-5 sm:grid-cols-2">
            <div>
              <label class="mb-2 block text-sm font-semibold text-ink" for="register-password">
                Mot de passe
              </label>
              <input
                class="w-full rounded-xl border border-ink/20 px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                id="register-password"
                type="password"
                autocomplete="new-password"
                formControlName="password"
              />
              @if (form.controls.password.touched && form.controls.password.hasError('required')) {
                <p class="mt-1 text-sm text-red-700">Le mot de passe est obligatoire.</p>
              } @else if (
                form.controls.password.touched &&
                form.controls.password.hasError('passwordStrength')
              ) {
                <p class="mt-1 text-sm text-red-700">
                  8 caractères minimum, avec au moins une lettre et un chiffre.
                </p>
              }
            </div>
            <div>
              <label
                class="mb-2 block text-sm font-semibold text-ink"
                for="register-confirm-password"
              >
                Confirmer le mot de passe
              </label>
              <input
                class="w-full rounded-xl border border-ink/20 px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                id="register-confirm-password"
                type="password"
                autocomplete="new-password"
                formControlName="confirmPassword"
              />
              @if (
                form.controls.confirmPassword.touched &&
                form.controls.confirmPassword.hasError('required')
              ) {
                <p class="mt-1 text-sm text-red-700">Veuillez confirmer le mot de passe.</p>
              } @else if (
                form.controls.confirmPassword.touched && form.hasError('passwordMismatch')
              ) {
                <p class="mt-1 text-sm text-red-700">Les mots de passe ne correspondent pas.</p>
              }
            </div>
          </div>

          <div class="grid gap-5 sm:grid-cols-2">
            <div>
              <label class="mb-2 block text-sm font-semibold text-ink" for="register-phone">
                Téléphone <span class="font-normal text-ink/60">(facultatif)</span>
              </label>
              <input
                class="w-full rounded-xl border border-ink/20 px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                id="register-phone"
                type="tel"
                autocomplete="tel"
                formControlName="phone"
              />
            </div>
            <div>
              <label class="mb-2 block text-sm font-semibold text-ink" for="register-city">
                Ville <span class="font-normal text-ink/60">(facultatif)</span>
              </label>
              <input
                class="w-full rounded-xl border border-ink/20 px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                id="register-city"
                autocomplete="address-level2"
                formControlName="city"
              />
            </div>
          </div>

          <button
            class="w-full rounded-xl bg-primary px-5 py-3 font-semibold text-ink transition hover:bg-primary/80 disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            [disabled]="loading()"
          >
            {{ loading() ? 'Création du compte…' : 'Créer mon compte' }}
          </button>
        </form>

        <p class="mt-6 text-center text-sm text-ink/75">
          Déjà inscrit·e ?
          <button
            class="font-semibold text-ink underline underline-offset-4"
            type="button"
            (click)="switchMode.emit()"
          >
            Se connecter
          </button>
        </p>
      </section>
    </div>
  `,
  styles: [
    `
      .auth-page-child {
        min-height: 100%;
        background: transparent;
        padding: 0;
      }

      .auth-page-child-card {
        max-width: 40rem;
        border-radius: 0;
        background: transparent;
        padding: 0;
        box-shadow: none;
      }
    `,
  ],
})
export class RegisterComponent {
  @Input() embedded = false;
  @Output() readonly switchMode = new EventEmitter<void>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  readonly accountType = signal<'PATIENT' | 'PSYCHOLOGIST'>('PATIENT');
  readonly loading = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly form = this.formBuilder.nonNullable.group(
    {
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, passwordStrengthValidator]],
      confirmPassword: ['', Validators.required],
      phone: [''],
      city: [''],
    },
    { validators: matchPasswordsValidator },
  );

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { confirmPassword: _confirmPassword, ...request } = this.form.getRawValue();
    this.errorMessage.set('');
    this.successMessage.set('');
    this.loading.set(true);

    const registration =
      this.accountType() === 'PATIENT'
        ? this.auth.registerPatient(request satisfies RegisterRequest)
        : this.auth.registerPsychologist(request satisfies RegisterRequest);

    registration.pipe(finalize(() => this.loading.set(false))).subscribe({
      next: () => {
        this.successMessage.set(
          this.accountType() === 'PSYCHOLOGIST'
            ? 'Votre compte est créé. Votre profil professionnel devra être complété et vérifié.'
            : 'Votre compte est créé. Vous pouvez maintenant vous connecter.',
        );
        this.form.reset();
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(
          error.status === 409
            ? 'Cette adresse e-mail est déjà utilisée.'
            : (error.error?.message ?? 'La création du compte est momentanément impossible.'),
        );
      },
    });
  }
}
