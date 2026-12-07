import { FormControl } from '@angular/forms';
import { passwordStrengthValidator } from './password-strength.validator';

describe('passwordStrengthValidator', () => {
  it('rejects passwords shorter than eight characters', () => {
    expect(passwordStrengthValidator(new FormControl('Abc123'))).toEqual({
      passwordStrength: true,
    });
  });

  it('requires at least one letter and one digit', () => {
    expect(passwordStrengthValidator(new FormControl('password'))).toEqual({
      passwordStrength: true,
    });
    expect(passwordStrengthValidator(new FormControl('12345678'))).toEqual({
      passwordStrength: true,
    });
  });

  it('accepts a password with enough characters, a letter, and a digit', () => {
    expect(passwordStrengthValidator(new FormControl('Password123'))).toBeNull();
  });
});
