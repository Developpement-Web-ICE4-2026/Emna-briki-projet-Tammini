import { FormControl, FormGroup } from '@angular/forms';
import { ageRangeValidator } from './age-range.validator';

describe('ageRangeValidator', () => {
  const createGroup = (minAge: number | null, maxAge: number | null) =>
    new FormGroup(
      {
        minAge: new FormControl(minAge),
        maxAge: new FormControl(maxAge),
      },
      { validators: ageRangeValidator },
    );

  it('rejects a minimum age greater than the maximum', () => {
    expect(createGroup(18, 12).errors).toEqual({ ageRange: true });
  });

  it('accepts equal bounds and a nullable maximum', () => {
    expect(createGroup(18, 18).errors).toBeNull();
    expect(createGroup(65, null).errors).toBeNull();
  });
});
