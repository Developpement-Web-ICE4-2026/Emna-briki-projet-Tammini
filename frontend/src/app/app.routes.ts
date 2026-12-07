import { Routes } from '@angular/router';
import { ComingSoonComponent } from './shared/components/coming-soon/coming-soon.component';
import { HomeComponent } from './features/home/home.component';
import { NotFoundComponent } from './shared/components/not-found/not-found.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { AdminDashboardComponent } from './features/dashboard/admin-dashboard.component';
import { PatientDashboardComponent } from './features/dashboard/patient-dashboard.component';
import { PsychologistDashboardComponent } from './features/dashboard/psychologist-dashboard.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { ForbiddenComponent } from './shared/components/forbidden/forbidden.component';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'matching', component: ComingSoonComponent },
  { path: 'psychologists', component: ComingSoonComponent },
  { path: 'login', component: LoginComponent },
  { path: 'connexion', redirectTo: 'login' },
  { path: 'register', component: RegisterComponent },
  {
    path: 'patient/dashboard',
    component: PatientDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PATIENT'] },
  },
  {
    path: 'psychologist/dashboard',
    component: PsychologistDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PSYCHOLOGIST'] },
  },
  {
    path: 'admin/dashboard',
    component: AdminDashboardComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] },
  },
  { path: 'forbidden', component: ForbiddenComponent },
  { path: '**', component: NotFoundComponent },
];
