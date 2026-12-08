import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const ageRangeValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const minAge = control.get('minAge')?.value;
  const maxAge = control.get('maxAge')?.value;

  if (minAge === null || minAge === '' || maxAge === null || maxAge === '') {
    return null;
  }

  return Number(minAge) <= Number(maxAge) ? null : { ageRange: true };
};
