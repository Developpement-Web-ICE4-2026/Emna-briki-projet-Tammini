import { HomeComponent } from './features/home/home.component';
import { NotFoundComponent } from './shared/components/not-found/not-found.component';
import { ResolveFn, Routes, UrlMatcher } from '@angular/router';
import { AuthPageComponent, AuthPageMode } from './features/auth/auth-page/auth-page.component';
import { AdminDashboardComponent } from './features/dashboard/admin-dashboard.component';
import { AdminLayoutComponent } from './features/dashboard/admin-layout.component';
import { AgeGroupsPageComponent } from './features/admin/age-groups-page.component';
import { ConcernsPageComponent } from './features/admin/concerns-page.component';
import { SpecialtiesPageComponent } from './features/admin/specialties-page.component';
import { PatientDashboardComponent } from './features/dashboard/patient-dashboard.component';
import { PsychologistDashboardComponent } from './features/dashboard/psychologist-dashboard.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { ForbiddenComponent } from './shared/components/forbidden/forbidden.component';
import { PsychologistProfilePageComponent } from './features/psychologists/psychologist-profile-page.component';
import { PsychologistsPageComponent } from './features/psychologists/psychologists-page.component';
import { VerificationsPageComponent } from './features/admin/verifications-page.component';
import { PsychologistLayoutComponent } from './features/psychologist/psychologist-layout.component';
import { PsychologistProfilePageComponent as PsychologistProfileEditorComponent } from './features/psychologist/psychologist-profile-page.component';
import { unsavedChangesGuard } from './core/guards/unsaved-changes.guard';
import { PsychologistAvailabilitiesPageComponent } from './features/psychologist/psychologist-availabilities-page.component';
import { PatientLayoutComponent } from './features/patient/patient-layout.component';
import { PatientAppointmentsPageComponent } from './features/patient/patient-appointments-page.component';
import { PsychologistRequestsPageComponent } from './features/psychologist/psychologist-requests-page.component';
import { PsychologistCalendarPageComponent } from './features/psychologist/psychologist-calendar-page.component';
import { PsychologistHistoryPageComponent } from './features/psychologist/psychologist-history-page.component';
import { MatchingPageComponent } from './features/patient/matching-page.component';
import { MatchingResultsPageComponent } from './features/patient/matching-results-page.component';
import { MatchingLayoutComponent } from './features/patient/matching-layout.component';
import { PatientReviewsPageComponent } from './features/patient/patient-reviews-page.component';
import { PsychologistReviewsPageComponent } from './features/psychologist/psychologist-reviews-page.component';
import { PatientFavoritesPageComponent } from './features/patient/patient-favorites-page.component';

const authPageMatcher: UrlMatcher = (segments) => {
  const isAuthPath =
    segments.length === 1 && (segments[0].path === 'login' || segments[0].path === 'register');

  return isAuthPath ? { consumed: segments } : null;
};

const authPageModeResolver: ResolveFn<AuthPageMode> = (route) =>
  route.url[0]?.path === 'register' ? 'register' : 'login';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  {
    path: 'matching',
    component: MatchingLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PATIENT'] },
    children: [
      { path: '', component: MatchingPageComponent, pathMatch: 'full' },
      { path: 'results', component: MatchingResultsPageComponent },
    ],
  },
  { path: 'psychologists/:id', component: PsychologistProfilePageComponent },
  { path: 'psychologists', component: PsychologistsPageComponent },
  { path: 'connexion', redirectTo: 'login' },
  {
    // Sharing one route config lets the form mode change without recreating the page.
    matcher: authPageMatcher,
    component: AuthPageComponent,
    // The resolver updates this mode from the matched URL segment.
    data: { mode: 'login' },
    resolve: { mode: authPageModeResolver },
    runGuardsAndResolvers: 'always',
  },
  {
    path: 'patient',
    component: PatientLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PATIENT'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: PatientDashboardComponent },
      { path: 'appointments', component: PatientAppointmentsPageComponent },
      { path: 'reviews', component: PatientReviewsPageComponent },
      { path: 'favorites', component: PatientFavoritesPageComponent },
      {
        path: 'history',
        component: PatientAppointmentsPageComponent,
        data: { history: true },
      },
    ],
  },
  {
    path: 'psychologist',
    component: PsychologistLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PSYCHOLOGIST'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: PsychologistDashboardComponent },
      { path: 'availabilities', component: PsychologistAvailabilitiesPageComponent },
      { path: 'requests', component: PsychologistRequestsPageComponent },
      { path: 'calendar', component: PsychologistCalendarPageComponent },
      { path: 'history', component: PsychologistHistoryPageComponent },
      { path: 'reviews', component: PsychologistReviewsPageComponent },
      {
        path: 'profile',
        component: PsychologistProfileEditorComponent,
        canDeactivate: [unsavedChangesGuard],
      },
    ],
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [roleGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        component: AdminDashboardComponent,
        data: { roles: ['ADMIN'] },
      },
      {
        path: 'specialties',
        component: SpecialtiesPageComponent,
        data: { roles: ['ADMIN'] },
      },
      {
        path: 'concerns',
        component: ConcernsPageComponent,
        data: { roles: ['ADMIN'] },
      },
      {
        path: 'age-groups',
        component: AgeGroupsPageComponent,
        data: { roles: ['ADMIN'] },
      },
      {
        path: 'verifications',
        component: VerificationsPageComponent,
        data: { roles: ['ADMIN'] },
      },
    ],
  },
  { path: 'forbidden', component: ForbiddenComponent },
  { path: '**', component: NotFoundComponent },
];
