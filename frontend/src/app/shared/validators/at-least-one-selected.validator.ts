import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function atLeastOneSelectedValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    Array.isArray(control.value) && control.value.length > 0
      ? null
      : { atLeastOneSelected: true };
}
