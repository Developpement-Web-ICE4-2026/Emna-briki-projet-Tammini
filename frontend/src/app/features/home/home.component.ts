import { Component } from '@angular/core';
import { HeroComponent } from './hero.component';
import { HowItWorksComponent } from './how-it-works.component';
import { TrustStripComponent } from './trust-strip.component';

@Component({
  selector: 'app-home',
  imports: [HeroComponent, TrustStripComponent, HowItWorksComponent],
  template: `
    <main>
      <app-hero />
      <app-trust-strip />
      <app-how-it-works />
    </main>
  `,
})
export class HomeComponent {}
