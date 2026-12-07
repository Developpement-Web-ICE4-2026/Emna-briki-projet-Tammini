import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="border-b border-ink/10 bg-white/90">
      <nav
        class="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8"
        aria-label="Navigation principale"
      >
        <a
          class="flex items-center gap-2 text-2xl font-semibold tracking-wide text-ink"
          routerLink="/home"
          (click)="closeMenu()"
        >
          Tammini
        </a>

        <div class="hidden items-center gap-8 md:flex">
          <a
            class="text-sm font-medium text-ink/75 transition hover:text-ink"
            routerLink="/home"
            routerLinkActive="text-ink"
            ariaCurrentWhenActive="page"
            >Accueil</a
          >
          <a
            class="text-sm font-medium text-ink/75 transition hover:text-ink"
            routerLink="/psychologists"
            >Psychologues</a
          >
          @if (auth.currentUser(); as user) {
            <a
              class="text-sm font-semibold text-ink underline-offset-4 hover:underline"
              [routerLink]="spaceLink()"
              >Mon espace</a
            >
            <span class="text-sm text-ink/75">{{ user.firstName }}</span>
            <button
              class="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-primary/80"
              type="button"
              (click)="logout()"
            >
              Déconnexion
            </button>
          } @else {
            <a class="text-sm font-medium text-ink/75 transition hover:text-ink" routerLink="/login"
              >Connexion</a
            >
            <a
              class="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-primary/80"
              routerLink="/register"
              >Créer un compte</a
            >
          }
        </div>

        <button
          class="flex size-10 items-center justify-center rounded-full border border-ink/15 text-ink md:hidden"
          type="button"
          aria-label="Afficher ou masquer le menu"
          [attr.aria-expanded]="menuOpen()"
          (click)="toggleMenu()"
        >
          @if (menuOpen()) {
            <span class="text-2xl leading-none" aria-hidden="true">&times;</span>
          } @else {
            <span class="text-xl leading-none" aria-hidden="true">&#9776;</span>
          }
        </button>
      </nav>

      @if (menuOpen()) {
        <div class="flex flex-col gap-1 border-t border-ink/10 px-5 py-3 md:hidden">
          <a
            class="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-soft-blue/50"
            routerLink="/home"
            (click)="closeMenu()"
            >Accueil</a
          >
          <a
            class="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-soft-blue/50"
            routerLink="/psychologists"
            (click)="closeMenu()"
            >Psychologues</a
          >
          @if (auth.currentUser(); as user) {
            <a
              class="rounded-lg px-3 py-2.5 text-sm font-semibold text-ink hover:bg-soft-blue/50"
              [routerLink]="spaceLink()"
              (click)="closeMenu()"
              >Mon espace · {{ user.firstName }}</a
            >
            <button
              class="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-ink hover:bg-soft-blue/50"
              type="button"
              (click)="logout()"
            >
              Déconnexion
            </button>
          } @else {
            <a
              class="rounded-lg px-3 py-2.5 text-sm font-semibold text-ink hover:bg-soft-blue/50"
              routerLink="/login"
              (click)="closeMenu()"
              >Connexion</a
            >
            <a
              class="rounded-lg px-3 py-2.5 text-sm font-semibold text-ink hover:bg-soft-blue/50"
              routerLink="/register"
              (click)="closeMenu()"
              >Créer un compte</a
            >
          }
        </div>
      }
    </header>
  `,
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly menuOpen = signal(false);
  readonly spaceLink = computed(() => {
    switch (this.auth.role()) {
      case 'PATIENT':
        return '/patient/dashboard';
      case 'PSYCHOLOGIST':
        return '/psychologist/dashboard';
      case 'ADMIN':
        return '/admin/dashboard';
      default:
        return '/home';
    }
  });

  toggleMenu(): void {
    this.menuOpen.update((isOpen) => !isOpen);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): void {
    this.auth.logout();
    this.closeMenu();
    void this.router.navigate(['/home']);
  }
}
