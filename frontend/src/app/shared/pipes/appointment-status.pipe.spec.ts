import { AppointmentStatusPipe } from './appointment-status.pipe';

describe('AppointmentStatusPipe', () => {
  const pipe = new AppointmentStatusPipe();

  it('returns a French label and palette classes for each status', () => {
    expect(pipe.transform('PENDING')).toEqual({
      label: 'En attente',
      classes: 'bg-soft-blue/50 text-ink',
    });
    expect(pipe.transform('CONFIRMED').label).toBe('Confirmé');
    expect(pipe.transform('REFUSED').label).toBe('Refusé');
    expect(pipe.transform('CANCELLED').label).toBe('Annulé');
    expect(pipe.transform('COMPLETED').label).toBe('Terminé');
    expect(pipe.transform('NO_SHOW').label).toBe('Absent');
  });
});
