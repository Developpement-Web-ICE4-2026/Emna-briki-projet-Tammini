import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, fromEvent, map, distinctUntilChanged } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header
      class="site-navbar"
      [class.site-navbar--home]="isHome()"
      [class.site-navbar--transparent]="isTransparent()"
      [class.site-navbar--solid]="!isTransparent()"
      [class.site-navbar--scrolled]="isHome() && hasScrolled()"
    >
      <nav
        class="navbar-inner mx-auto flex max-w-7xl items-center justify-between px-5 md:px-8"
        aria-label="Navigation principale"
      >
        <a
          class="brand-link group flex items-center gap-3"
          routerLink="/home"
          aria-label="Tammini, accueil"
          (click)="closeMenu()"
        >
          <img
            class="brand-mark h-12 w-12 shrink-0 object-contain transition-transform duration-300 ease-out group-hover:rotate-[12deg] group-hover:scale-[1.08] motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:scale-100 md:h-14 md:w-14"
            src="/images/logo.png"
            alt="Logo Tammini"
          />
          <span
            class="font-serif text-2xl font-light leading-none tracking-wide text-ink md:text-3xl"
          >
            Tammini
          </span>
        </a>

        <div class="desktop-nav items-center gap-8">
          <a
            class="nav-link"
            routerLink="/home"
            routerLinkActive="nav-link-active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
            >Accueil</a
          >
          <a
            class="nav-link"
            routerLink="/psychologists"
            routerLinkActive="nav-link-active"
            ariaCurrentWhenActive="page"
            >Psychologues</a
          >
          @if (auth.currentUser(); as user) {
            <a
              class="nav-link"
              [routerLink]="spaceLink()"
              routerLinkActive="nav-link-active"
              ariaCurrentWhenActive="page"
              >Mon espace</a
            >
            <span
              class="nav-user"
              [attr.aria-label]="'Compte de ' + user.firstName + ' ' + user.lastName"
            >
              <span class="nav-user-avatar" aria-hidden="true">{{
                initials(user.firstName, user.lastName)
              }}</span>
              <span>{{ user.firstName }}</span>
            </span>
            <button class="nav-logout" type="button" (click)="logout()">Déconnexion</button>
          } @else {
            <a class="nav-link" routerLink="/login" routerLinkActive="nav-link-active">Connexion</a>
            <a class="nav-register" routerLink="/register" routerLinkActive="nav-register-active">
              Créer un compte
            </a>
          }
        </div>

        <button
          class="menu-toggle md:hidden"
          type="button"
          aria-label="Afficher ou masquer le menu"
          [attr.aria-expanded]="menuOpen()"
          (click)="toggleMenu()"
        >
          <span class="menu-line" [class.menu-line--first-open]="menuOpen()"></span>
          <span class="menu-line" [class.menu-line--middle-open]="menuOpen()"></span>
          <span class="menu-line" [class.menu-line--last-open]="menuOpen()"></span>
        </button>
      </nav>

      <div
        class="mobile-menu px-5 md:hidden"
        [class.mobile-menu--open]="menuOpen()"
        [attr.aria-hidden]="!menuOpen()"
        [attr.inert]="menuOpen() ? null : ''"
      >
        <a class="mobile-link" routerLink="/home" (click)="closeMenu()">Accueil</a>
        <a class="mobile-link" routerLink="/psychologists" (click)="closeMenu()">Psychologues</a>
        @if (auth.currentUser(); as user) {
          <a class="mobile-link" [routerLink]="spaceLink()" (click)="closeMenu()">Mon espace</a>
          <div class="mobile-user">
            <span class="nav-user-avatar" aria-hidden="true">{{
              initials(user.firstName, user.lastName)
            }}</span>
            <span>{{ user.firstName }}</span>
          </div>
          <button class="mobile-link text-left" type="button" (click)="logout()">
            Déconnexion
          </button>
        } @else {
          <a class="mobile-link" routerLink="/login" (click)="closeMenu()">Connexion</a>
          <a class="nav-register my-2" routerLink="/register" (click)="closeMenu()"
            >Créer un compte</a
          >
        }
      </div>
    </header>
  `,
  styles: [
    `
      .site-navbar {
        position: sticky;
        z-index: 40;
        top: 0;
        border-bottom: 1px solid transparent;
        transition:
          background-color 250ms ease,
          border-color 250ms ease,
          box-shadow 250ms ease;
      }

      .site-navbar--transparent {
        background-color: transparent;
      }

      .site-navbar--home {
        margin-bottom: -4.5rem;
      }

      .site-navbar--solid {
        border-bottom-color: #e4ded5;
        background-color: #fbf8f3;
        box-shadow: 0 3px 12px rgb(47 62 78 / 7%);
      }

      .navbar-inner {
        min-height: 4.5rem;
        padding-block: 0.75rem;
        transition:
          min-height 250ms ease,
          padding 250ms ease;
      }

      .site-navbar--scrolled .navbar-inner {
        min-height: 3.75rem;
        padding-block: 0.5rem;
      }

      .site-navbar--home.site-navbar--scrolled {
        margin-bottom: -3.75rem;
      }

      .brand-link {
        animation: brand-enter 650ms ease-out both;
      }

      .desktop-nav {
        display: none;
      }

      .nav-link {
        position: relative;
        color: #2f3e4e;
        font-family: Inter, Arial, sans-serif;
        font-size: 0.9rem;
        font-weight: 500;
        text-decoration: none;
      }

      .nav-link::after {
        position: absolute;
        right: 0;
        bottom: -0.5rem;
        left: 0;
        height: 2px;
        background: #b2c2a2;
        content: '';
        transform: scaleX(0);
        transform-origin: left;
        transition: transform 220ms ease;
      }

      .nav-link:hover::after,
      .nav-link-active::after {
        transform: scaleX(1);
      }

      .nav-user {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        color: #2f3e4e;
        font-size: 0.875rem;
      }

      .nav-user-avatar {
        display: inline-flex;
        width: 2rem;
        height: 2rem;
        align-items: center;
        justify-content: center;
        border-radius: 9999px;
        background: #d6cadd;
        color: #2f3e4e;
        font-size: 0.75rem;
        font-weight: 700;
      }

      .nav-register {
        display: inline-flex;
        min-height: 2.7rem;
        align-items: center;
        justify-content: center;
        border-radius: 9999px;
        background: #2f3e4e;
        padding: 0.65rem 1.15rem;
        color: #fff;
        font-size: 0.875rem;
        font-weight: 600;
        text-decoration: none;
        transition:
          transform 180ms ease,
          background-color 180ms ease;
      }

      .nav-register:hover,
      .nav-register-active {
        background: #46596c;
      }

      .nav-register:hover {
        transform: translateY(-2px);
      }

      .nav-register:focus-visible,
      .nav-logout:focus-visible,
      .menu-toggle:focus-visible,
      .mobile-link:focus-visible {
        outline: 3px solid #7e99b4;
        outline-offset: 3px;
      }

      .nav-logout {
        border: 0;
        background: transparent;
        color: #2f3e4e;
        font: inherit;
        font-size: 0.875rem;
        cursor: pointer;
      }

      .menu-toggle {
        position: relative;
        display: flex;
        width: 2.75rem;
        height: 2.75rem;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        border: 1px solid rgb(47 62 78 / 22%);
        border-radius: 9999px;
        background: #fbf8f3;
        cursor: pointer;
      }

      .menu-line {
        width: 1.1rem;
        height: 2px;
        border-radius: 2px;
        background: #2f3e4e;
        transition:
          transform 220ms ease,
          opacity 180ms ease;
      }

      .menu-line--first-open {
        transform: translateY(7px) rotate(45deg);
      }

      .menu-line--middle-open {
        opacity: 0;
      }

      .menu-line--last-open {
        transform: translateY(-7px) rotate(-45deg);
      }

      .mobile-menu {
        max-height: 0;
        overflow: hidden;
        border-top: 0 solid transparent;
        opacity: 0;
        visibility: hidden;
        transform: translateY(-0.5rem);
        transition:
          max-height 300ms ease,
          opacity 220ms ease,
          transform 220ms ease,
          visibility 220ms ease;
      }

      .mobile-menu--open {
        max-height: 24rem;
        border-top-width: 1px;
        border-top-color: #e4ded5;
        padding-block: 0.5rem 1rem;
        opacity: 1;
        visibility: visible;
        transform: translateY(0);
      }

      .mobile-link {
        display: block;
        width: 100%;
        border: 0;
        border-radius: 0.6rem;
        background: transparent;
        padding: 0.7rem 0.75rem;
        color: #2f3e4e;
        font-size: 0.9rem;
        text-decoration: none;
        cursor: pointer;
      }

      .mobile-link:hover {
        background: rgb(209 220 229 / 55%);
      }

      .mobile-user {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.6rem 0.75rem;
        color: #2f3e4e;
        font-size: 0.875rem;
      }

      @keyframes brand-enter {
        from {
          opacity: 0;
          transform: translateY(-0.45rem);
        }

        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @media (min-width: 768px) {
        .desktop-nav {
          display: flex;
        }

        .menu-toggle,
        .mobile-menu {
          display: none;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .site-navbar,
        .navbar-inner,
        .brand-link,
        .nav-link::after,
        .nav-register,
        .menu-line,
        .mobile-menu {
          animation: none;
          scroll-behavior: auto;
          transition: none;
        }

        .nav-register:hover,
        .mobile-menu {
          transform: none;
        }
      }
    `,
  ],
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly menuOpen = signal(false);
  readonly isHome = signal(false);
  readonly hasScrolled = signal(false);
  readonly isTransparent = computed(() => this.isHome() && !this.hasScrolled());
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

  constructor() {
    this.updateHomeRoute();
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.updateHomeRoute();
        this.closeMenu();
      });

    fromEvent(window, 'scroll', { passive: true })
      .pipe(
        map(() => window.scrollY > 40),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((scrolled) => this.hasScrolled.set(scrolled));

    this.hasScrolled.set(window.scrollY > 40);
  }

  toggleMenu(): void {
    this.menuOpen.update((isOpen) => !isOpen);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  initials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }

  logout(): void {
    this.auth.logout();
    this.closeMenu();
    void this.router.navigate(['/home']);
  }

  private updateHomeRoute(): void {
    const path = this.router.url.split('?')[0];
    this.isHome.set(path === '/' || path === '/home');
  }
}
