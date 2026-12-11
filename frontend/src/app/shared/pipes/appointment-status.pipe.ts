import { Pipe, PipeTransform } from '@angular/core';
import { AppointmentStatus } from '../../core/models/appointment.model';

export interface AppointmentStatusPresentation {
  label: string;
  classes: string;
}

const presentations: Record<AppointmentStatus, AppointmentStatusPresentation> = {
  PENDING: { label: 'En attente', classes: 'bg-soft-blue/50 text-ink' },
  CONFIRMED: { label: 'Confirmé', classes: 'bg-sage/45 text-ink' },
  REFUSED: { label: 'Refusé', classes: 'bg-blush/55 text-ink' },
  CANCELLED: { label: 'Annulé', classes: 'bg-beige/60 text-ink' },
  COMPLETED: { label: 'Terminé', classes: 'bg-sage/30 text-ink' },
  NO_SHOW: { label: 'Absent', classes: 'bg-lavender/45 text-ink' },
};

@Pipe({
  name: 'appointmentStatus',
  standalone: true,
})
export class AppointmentStatusPipe implements PipeTransform {
  transform(status: AppointmentStatus | null | undefined): AppointmentStatusPresentation {
    return status ? presentations[status] : { label: '', classes: 'bg-ink/10 text-ink' };
  }
}
