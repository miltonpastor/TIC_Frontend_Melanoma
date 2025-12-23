import { FormControl, FormGroup } from '@angular/forms';
import { MyValidators } from './validators';

describe('MyValidators', () => {
  describe('passwordMatchValidator', () => {
    it('debe retornar null cuando las contraseñas coinciden', () => {
      const form = new FormGroup({
        password: new FormControl('123456'),
        confirmPassword: new FormControl('123456')
      });

      const result = MyValidators.passwordMatchValidator(form);

      expect(result).toBeNull();
    });

    it('debe retornar error cuando las contraseñas no coinciden', () => {
      const form = new FormGroup({
        password: new FormControl('123456'),
        confirmPassword: new FormControl('654321')
      });

      const result = MyValidators.passwordMatchValidator(form);

      expect(result).toEqual({ passwordMismatch: true });
      expect(form.get('confirmPassword')?.errors).toEqual({ passwordMismatch: true });
    });

    it('debe retornar null cuando los campos están vacíos', () => {
      const form = new FormGroup({
        password: new FormControl(''),
        confirmPassword: new FormControl('')
      });

      const result = MyValidators.passwordMatchValidator(form);

      expect(result).toBeNull();
    });
  });
});
