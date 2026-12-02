import { Routes } from '@angular/router';
import { ComingSoonComponent } from './shared/components/coming-soon/coming-soon.component';
import { HomeComponent } from './features/home/home.component';
import { NotFoundComponent } from './shared/components/not-found/not-found.component';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'matching', component: ComingSoonComponent },
  { path: 'psychologists', component: ComingSoonComponent },
  { path: 'connexion', component: ComingSoonComponent },
  { path: '**', component: NotFoundComponent },
];
