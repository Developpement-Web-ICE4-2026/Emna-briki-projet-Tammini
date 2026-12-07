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
    <router-outlet />
    <app-footer />

    @if (notifications.message(); as message) {
      <div
        class="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-4 rounded-xl border border-blush bg-white px-5 py-4 text-sm text-ink shadow-lg"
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
  `,
})
export class App {
  readonly notifications = inject(NotificationService);
}
