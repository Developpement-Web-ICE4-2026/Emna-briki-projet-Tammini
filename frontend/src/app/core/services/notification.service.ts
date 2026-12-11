import { Injectable, inject, signal } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { filter } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly router = inject(Router);

  readonly message = signal<string | null>(null);

  // Minuteur de disparition automatique
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    // À chaque début de navigation, on efface le message affiché
    this.router.events
      .pipe(filter((event) => event instanceof NavigationStart))
      .subscribe(() => this.clear());
  }

  show(message: string): void {
    clearTimeout(this.timer); // annule l'ancien minuteur pour qu'ils ne s'empilent pas
    this.message.set(message);
    // Le message disparaît tout seul après 5 secondes
    this.timer = setTimeout(() => this.clear(), 5000);
  }

  clear(): void {
    clearTimeout(this.timer);
    this.message.set(null);
  }
}