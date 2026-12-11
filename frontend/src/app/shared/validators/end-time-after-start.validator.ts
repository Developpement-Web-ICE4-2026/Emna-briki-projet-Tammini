import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const endTimeAfterStartValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const startTime = control.get('startTime')?.value;
  const endTime = control.get('endTime')?.value;
  if (typeof startTime !== 'string' || typeof endTime !== 'string' || !startTime || !endTime) {
    return null;
  }
  return endTime > startTime ? null : { endTimeAfterStart: true };
};
