import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './shared/components/footer/footer.component';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { NotificationService } from './core/services/notification.service';

@Component({
  imports: [FooterComponent, NavbarComponent, RouterOutlet],
  selector: 'app-root',
  template: `
    <app-navbar />
    @if (notifications.message(); as message) {
      <div
        class="mx-auto my-4 flex w-[calc(100%-2rem)] max-w-6xl items-start justify-between gap-4 rounded-xl border border-blush bg-white px-5 py-4 text-sm text-ink shadow-sm sm:w-[calc(100%-3rem)] lg:w-[calc(100%-4rem)]"
        role="alert"
        aria-live="assertive"
      >
        <p>{{ message }}</p>
        <button
          class="font-semibold underline underline-offset-2"
          type="button"
          aria-label="Fermer la notification"
          (click)="notifications.clear()"
        >
          Fermer
        </button>
      </div>
    }
    <router-outlet />
    <app-footer />
  `,
})
export class App {
  readonly notifications = inject(NotificationService);
}
