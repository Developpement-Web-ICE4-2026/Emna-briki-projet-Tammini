import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-matching-layout',
  imports: [RouterOutlet],
  template: `
    <div class="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
      <router-outlet />
    </div>
  `,
})
export class MatchingLayoutComponent {}
