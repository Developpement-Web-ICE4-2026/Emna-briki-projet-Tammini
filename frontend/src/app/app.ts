import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './shared/components/footer/footer.component';
import { NavbarComponent } from './shared/components/navbar/navbar.component';

@Component({
  imports: [FooterComponent, NavbarComponent, RouterOutlet],
  selector: 'app-root',
  template: `
    <app-navbar />
    <router-outlet />
    <app-footer />
  `,
})
export class App {}
