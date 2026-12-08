import { FormControl } from '@angular/forms';
import { priceRangeValidator } from './price-range.validator';

describe('priceRangeValidator', () => {
  const validator = priceRangeValidator(20, 500);

  it('rejects prices outside the allowed interval', () => {
    expect(validator(new FormControl(19))).toEqual({ priceRange: true });
    expect(validator(new FormControl(501))).toEqual({ priceRange: true });
  });

  it('accepts both limits and an empty optional value', () => {
    expect(validator(new FormControl(20))).toBeNull();
    expect(validator(new FormControl(500))).toBeNull();
    expect(validator(new FormControl(null))).toBeNull();
  });
});
