import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { Appointment } from '../../../core/models/appointment.model';
import { ReviewService } from '../../../core/services/review.service';
import { AppointmentCardComponent } from './appointment-card.component';

describe('AppointmentCardComponent reviews', () => {
  let fixture: ComponentFixture<AppointmentCardComponent>;

  const appointment: Appointment = {
    id: 'clx8k2j0a0000abcd1234efgh',
    patientId: 'patient-1',
    psychologistId: 'psychologist-1',
    availabilityId: 'slot-1',
    appointmentDate: '2026-12-11T09:00:00.000Z',
    status: 'COMPLETED',
    createdAt: '2026-12-01T09:00:00.000Z',
    availability: { date: '2026-12-11', startTime: '09:00', endTime: '10:00' },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppointmentCardComponent],
      providers: [
        {
          provide: ReviewService,
          useValue: { saving: signal(false), create: vi.fn().mockReturnValue(of({})) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppointmentCardComponent);
    fixture.componentRef.setInput('appointment', appointment);
    fixture.componentRef.setInput('viewerRole', 'PATIENT');
    fixture.detectChanges();
  });

  it('opens the review form for a completed appointment without a review', () => {
    fixture.componentRef.setInput('reviewStatusLoaded', true);
    fixture.detectChanges();

    const button: HTMLButtonElement | null = fixture.nativeElement.querySelector(
      'button',
    );
    expect(fixture.nativeElement.textContent).toContain('Laisser un avis');
    button?.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-review')).not.toBeNull();
  });

  it('shows the published state instead of the form when a review exists', () => {
    fixture.componentRef.setInput('reviewed', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Avis publié');
    expect(fixture.nativeElement.textContent).not.toContain('Laisser un avis');
  });
});
