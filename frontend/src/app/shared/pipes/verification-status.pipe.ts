import { Pipe, PipeTransform } from '@angular/core';
import { VerificationStatus } from '../../core/models/psychologist.model';

@Pipe({
  name: 'verificationStatus',
  standalone: true,
})
export class VerificationStatusPipe implements PipeTransform {
  private readonly labels: Record<VerificationStatus, string> = {
    EN_ATTENTE: 'En attente',
    VERIFIE: 'Vérifié',
    REFUSE: 'Refusé',
    A_COMPLETER: 'À compléter',
  };

  transform(value: VerificationStatus | null | undefined): string {
    return value ? this.labels[value] : '';
  }
}
