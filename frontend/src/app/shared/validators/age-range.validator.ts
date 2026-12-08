import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const ageRangeValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const minAge = control.get('minAge')?.value;
  const maxAge = control.get('maxAge')?.value;

  if (maxAge === null || maxAge === undefined || maxAge === '') {
    return null;
  }

  const minimum = Number(minAge);
  const maximum = Number(maxAge);
  return Number.isFinite(minimum) && Number.isFinite(maximum) && minimum > maximum
    ? { ageRange: true }
    : null;
};
