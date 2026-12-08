import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function priceRangeValidator(min: number, max: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (value === null || value === undefined || value === '') return null;

    const price = Number(value);
    return Number.isFinite(price) && price >= min && price <= max
      ? null
      : { priceRange: true };
  };
}
