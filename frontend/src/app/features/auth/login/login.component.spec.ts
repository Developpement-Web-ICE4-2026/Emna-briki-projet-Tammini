import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthResponse } from '../../../core/models/auth.model';
import { User } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let auth: AuthService;

  const response: AuthResponse = {
    token: 'test-token',
    user: {
      id: 'patient-1',
      firstName: 'Nour',
      lastName: 'Patient',
      email: 'nour@example.tn',
      role: 'PATIENT',
      status: 'ACTIVE',
      dateOfBirth: null,
      phone: null,
      city: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    } satisfies User,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    auth = TestBed.inject(AuthService);
  });

  it('is invalid when the form is empty', () => {
    expect(component.form.invalid).toBe(true);
  });

  it('shows an error for an invalid email', () => {
    component.form.controls.email.setValue('not-an-email');
    component.form.controls.email.markAsTouched();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Saisissez une adresse e-mail valide.');
  });

  it('calls AuthService.login with a valid form', () => {
    const login = vi.spyOn(auth, 'login').mockReturnValue(of(response));
    vi.spyOn(auth, 'redirectAfterLogin');
    component.form.setValue({ email: 'nour@example.tn', password: 'Password123' });

    component.submit();

    expect(login).toHaveBeenCalledWith({ email: 'nour@example.tn', password: 'Password123' });
  });
});
