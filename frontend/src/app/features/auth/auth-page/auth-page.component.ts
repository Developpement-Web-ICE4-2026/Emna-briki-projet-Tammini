import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { LoginComponent } from '../login/login.component';
import { RegisterComponent } from '../register/register.component';

export type AuthPageMode = 'login' | 'register';

@Component({
  selector: 'app-auth-page',
  imports: [LoginComponent, RegisterComponent],
  template: `
    <main class="auth-layout">
      <div class="auth-mobile-banner" aria-label="Tammini, un espace d'écoute">
        <img class="h-full w-full object-cover" src="/images/login.jpg" alt="" />
        <div class="auth-image-overlay">
          <p class="font-serif text-xl leading-snug text-white">
            Le premier pas est souvent le plus courageux.
          </p>
        </div>
      </div>

      <div
        class="auth-image-panel"
        [class.auth-image-panel--register]="mode() === 'register'"
        aria-hidden="true"
      >
        <img class="h-full w-full object-cover" src="/images/login.jpg" alt="" />
        <div class="auth-image-overlay">
          <p class="max-w-md font-serif text-3xl leading-snug text-white xl:text-4xl">
            Le premier pas est souvent le plus courageux.
          </p>
        </div>
      </div>

      <div class="auth-form-panel" [class.auth-form-panel--register]="mode() === 'register'">
        <div
          class="auth-form-surface"
          [class.auth-form-surface--active]="mode() === 'login'"
          [attr.aria-hidden]="mode() !== 'login'"
          [attr.inert]="mode() === 'login' ? null : ''"
        >
          <app-login [embedded]="true" (switchMode)="setMode('register')" />
        </div>
        <div
          class="auth-form-surface"
          [class.auth-form-surface--active]="mode() === 'register'"
          [attr.aria-hidden]="mode() !== 'register'"
          [attr.inert]="mode() === 'register' ? null : ''"
        >
          <app-register [embedded]="true" (switchMode)="setMode('login')" />
        </div>
      </div>
    </main>
  `,
  styles: [
    `
      .auth-layout {
        position: relative;
        min-height: calc(100svh - 4.5rem);
        overflow: hidden;
        background: #fbf8f3;
      }

      .auth-image-panel {
        position: absolute;
        z-index: 2;
        inset-block: 0;
        left: 0;
        width: 50%;
        overflow: hidden;
        transform: translateX(0);
        transition: transform 700ms ease-in-out;
      }

      .auth-image-panel--register {
        transform: translateX(100%);
      }

      .auth-image-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: flex-end;
        padding: clamp(1.5rem, 5vw, 4rem);
        background: linear-gradient(
          0deg,
          rgb(47 62 78 / 78%),
          rgb(47 62 78 / 12%) 75%,
          transparent
        );
      }

      .auth-form-panel {
        position: absolute;
        inset-block: 0;
        left: 50%;
        width: 50%;
        transform: translateX(0);
        transition: transform 700ms ease-in-out;
      }

      .auth-form-panel--register {
        transform: translateX(-100%);
      }

      .auth-form-surface {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem clamp(1.5rem, 4vw, 4rem);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition:
          opacity 450ms ease-in-out,
          visibility 450ms ease-in-out;
      }

      .auth-form-surface--active {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
      }

      .auth-mobile-banner {
        display: none;
      }

      @media (max-width: 1023px) {
        .auth-layout {
          min-height: calc(100svh - 4rem);
          overflow: visible;
        }

        .auth-mobile-banner {
          position: relative;
          display: flex;
          height: 10rem;
          overflow: hidden;
        }

        .auth-mobile-banner .auth-image-overlay {
          padding: 1.25rem 1.5rem;
        }

        .auth-image-panel {
          display: none;
        }

        .auth-form-panel {
          position: relative;
          left: auto;
          width: 100%;
          min-height: 850px;
          padding: 1.5rem;
          transform: none;
        }

        .auth-form-surface {
          align-items: flex-start;
          padding: 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .auth-image-panel,
        .auth-form-panel,
        .auth-form-surface {
          transition: none;
        }
      }
    `,
  ],
})
export class AuthPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly mode = signal<AuthPageMode>('login');

  constructor() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      this.mode.set(data['mode'] as AuthPageMode);
    });
  }

  setMode(mode: AuthPageMode): void {
    if (mode === this.mode()) {
      return;
    }

    void this.router.navigate([`/${mode}`], { replaceUrl: true });
  }
}
