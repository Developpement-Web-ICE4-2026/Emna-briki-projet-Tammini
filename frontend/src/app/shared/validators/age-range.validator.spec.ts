import { FormControl, FormGroup } from '@angular/forms';
import { ageRangeValidator } from './age-range.validator';

describe('ageRangeValidator', () => {
  it('accepts a range where the minimum is less than the maximum', () => {
    const form = new FormGroup({
      minAge: new FormControl(12),
      maxAge: new FormControl(18),
    });

    expect(ageRangeValidator(form)).toBeNull();
  });

  it('accepts an open-ended range with no maximum age', () => {
    const form = new FormGroup({
      minAge: new FormControl(65),
      maxAge: new FormControl(null),
    });

    expect(ageRangeValidator(form)).toBeNull();
  });

  it('rejects a minimum age greater than the maximum age', () => {
    const form = new FormGroup({
      minAge: new FormControl(20),
      maxAge: new FormControl(10),
    });

    expect(ageRangeValidator(form)).toEqual({ ageRange: true });
  });
});
