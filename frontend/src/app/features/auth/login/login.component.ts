import { HttpErrorResponse } from '@angular/common/http';
import { Component, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <div class="bg-beige/25 px-5 py-14 md:py-20" [class.auth-page-child]="embedded">
      <section
        class="mx-auto max-w-lg rounded-2xl bg-white p-6 shadow-sm md:p-10"
        [class.auth-page-child-card]="embedded"
      >
        <p class="text-sm font-semibold tracking-wide text-ink/65">Ravi·e de vous revoir</p>
        <h1 class="mt-2 font-serif text-4xl font-medium text-ink">Connexion</h1>
        <p class="mt-3 leading-7 text-ink/70">
          Reprenez votre chemin à votre rythme. Votre espace vous attend.
        </p>

        @if (errorMessage()) {
          <p
            class="mt-6 rounded-xl border border-blush bg-blush/40 px-4 py-3 text-sm text-ink"
            role="alert"
          >
            {{ errorMessage() }}
          </p>
        }

        <form class="mt-7 space-y-5" [formGroup]="form" (ngSubmit)="submit()">
          <div>
            <label class="mb-2 block text-sm font-semibold text-ink" for="login-email">
              Adresse e-mail
            </label>
            <input
              class="w-full rounded-xl border border-ink/20 px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              id="login-email"
              type="email"
              autocomplete="email"
              formControlName="email"
              [attr.aria-invalid]="form.controls.email.invalid && form.controls.email.touched"
            />
            @if (form.controls.email.touched && form.controls.email.hasError('required')) {
              <p class="mt-1 text-sm text-red-700">L'adresse e-mail est obligatoire.</p>
            } @else if (form.controls.email.touched && form.controls.email.hasError('email')) {
              <p class="mt-1 text-sm text-red-700">Saisissez une adresse e-mail valide.</p>
            }
          </div>

          <div>
            <label class="mb-2 block text-sm font-semibold text-ink" for="login-password">
              Mot de passe
            </label>
            <input
              class="w-full rounded-xl border border-ink/20 px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              id="login-password"
              type="password"
              autocomplete="current-password"
              formControlName="password"
              [attr.aria-invalid]="form.controls.password.invalid && form.controls.password.touched"
            />
            @if (form.controls.password.touched && form.controls.password.hasError('required')) {
              <p class="mt-1 text-sm text-red-700">Le mot de passe est obligatoire.</p>
            }
          </div>

          <button
            class="w-full rounded-xl bg-primary px-5 py-3 font-semibold text-ink transition hover:bg-primary/80 disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            [disabled]="loading()"
          >
            {{ loading() ? 'Connexion…' : 'Me connecter' }}
          </button>
        </form>

        <p class="mt-6 text-center text-sm text-ink/75">
          Pas encore de compte ?
          <button
            class="font-semibold text-ink underline underline-offset-4"
            type="button"
            (click)="switchMode.emit()"
          >
            Créer un compte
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
        max-width: 32rem;
        border-radius: 0;
        background: transparent;
        padding: 0;
        box-shadow: none;
      }
    `,
  ],
})
export class LoginComponent {
  @Input() embedded = false;
  @Output() readonly switchMode = new EventEmitter<void>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  readonly loading = signal(false);
  readonly errorMessage = signal('');
  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage.set('');
    this.loading.set(true);
    this.auth
      .login(this.form.getRawValue())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () =>
          this.auth.redirectAfterLogin(
            this.route.snapshot.queryParamMap.get('returnUrl') ?? undefined,
          ),
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(
            error.status === 401
              ? 'Identifiants invalides'
              : (error.error?.message ?? 'La connexion est momentanément impossible.'),
          );
        },
      });
  }
}
