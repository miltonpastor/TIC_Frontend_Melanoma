import { Router } from '@angular/router';
import { createComponentFactory, Spectator, mockProvider } from '@ngneat/spectator/jest';
import { of, throwError } from 'rxjs';
import { fakeAsync, tick, flush } from '@angular/core/testing';
import { Register } from './register';
import { AuthService } from '../../../../core/services/auth.service';

describe('Register', () => {
  let spectator: Spectator<Register>;
  let authService: jest.Mocked<AuthService>;
  let router: jest.Mocked<Router>;

  const createComponent = createComponentFactory({
    component: Register,
    providers: [
      mockProvider(AuthService),
      mockProvider(Router)
    ],
    shallow: true
  });

  beforeEach(() => {
    spectator = createComponent({
      props: {},
      detectChanges: false
    });
    authService = spectator.inject(AuthService) as jest.Mocked<AuthService>;
    router = spectator.inject(Router) as jest.Mocked<Router>;

    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('debe crear el componente', () => {
    expect(spectator.component).toBeTruthy();
  });

  describe('registerUser', () => {
    beforeEach(() => {
      spectator.component.registerForm.patchValue({
        email: 'test@test.com',
        password: 'Test1234!',
        confirmPassword: 'Test1234!'
      });
    });

    it('debe registrar usuario exitosamente y redirigir', fakeAsync(() => {
      authService.register.mockReturnValue(of({user_sub: '12345', status: 'success', message: 'User created' }));

      spectator.component.registerUser();
      tick();

      expect(authService.register).toHaveBeenCalledWith({
        email: 'test@test.com',
        password: 'Test1234!'
      });
      expect(spectator.component.status).toBe('success');
      expect(spectator.component.registeredEmail).toBe('test@test.com');
      expect(router.navigate).toHaveBeenCalledWith(['/auth/confirm-signup'], {
        state: { email: 'test@test.com' }
      });
      flush();
    }));

    it('debe manejar error con mensaje del backend', fakeAsync(() => {
      const errorResponse = { error: { detail: 'Email ya registrado' } };
      authService.register.mockReturnValue(throwError(() => errorResponse));

      spectator.component.registerUser();
      tick();

      expect(spectator.component.status).toBe('failed');
      expect(spectator.component.statusMessage).toBe('Email ya registrado');
      flush();
    }));

    it('debe manejar error sin mensaje del backend', fakeAsync(() => {
      authService.register.mockReturnValue(throwError(() => ({})));

      spectator.component.registerUser();
      tick();

      expect(spectator.component.status).toBe('failed');
      expect(spectator.component.statusMessage).toContain('Error al crear la cuenta');
      flush();
    }));

    it('NO debe enviar si el form es inválido', () => {
      spectator.component.registerForm.patchValue({ email: 'invalid' });

      spectator.component.registerUser();

      expect(authService.register).not.toHaveBeenCalled();
      expect(spectator.component.registerForm.touched).toBe(true);
    });
  });

  describe('validaciones', () => {
    it('debe validar email con patrón correcto', () => {
      spectator.component.registerForm.patchValue({ email: 'test@test.com' });
      expect(spectator.component.email?.valid).toBe(true);
    });

    it('debe invalidar email con formato incorrecto', () => {
      spectator.component.registerForm.patchValue({ email: 'invalid-email' });
      expect(spectator.component.email?.hasError('pattern')).toBe(true);
    });

    it('debe validar contraseña con patrón correcto', () => {
      spectator.component.registerForm.patchValue({ password: 'Test1234!' });
      expect(spectator.component.password?.valid).toBe(true);
    });

    it('debe invalidar contraseña débil', () => {
      spectator.component.registerForm.patchValue({ password: 'weak' });
      expect(spectator.component.password?.hasError('pattern')).toBe(true);
    });

    it('debe mostrar error cuando contraseñas no coinciden', () => {
      spectator.component.registerForm.patchValue({
        password: 'Test1234!',
        confirmPassword: 'Different1!'
      });

      expect(spectator.component.confirmPassword?.hasError('passwordMismatch')).toBe(true);
    });
  });

  describe('getters de validación', () => {
    it('emailInvalid debe retornar true cuando email es tocado e inválido', () => {
      spectator.component.registerForm.patchValue({ email: 'invalid' });
      spectator.component.email?.markAsTouched();

      expect(spectator.component.emailInvalid).toBe(true);
    });

    it('emailInvalid debe retornar false cuando email es válido', () => {
      spectator.component.registerForm.patchValue({ email: 'test@test.com' });
      spectator.component.email?.markAsTouched();

      expect(spectator.component.emailInvalid).toBe(false);
    });

    it('passwordInvalid debe retornar true cuando password es tocado e inválido', () => {
      spectator.component.registerForm.patchValue({ password: 'weak' });
      spectator.component.password?.markAsTouched();

      expect(spectator.component.passwordInvalid).toBe(true);
    });

    it('confirmPasswordInvalid debe retornar true cuando es tocado e inválido', () => {
      spectator.component.registerForm.patchValue({
        password: 'Test1234!',
        confirmPassword: ''
      });
      spectator.component.confirmPassword?.markAsTouched();

      expect(spectator.component.confirmPasswordInvalid).toBe(true);
    });
  });

  it('debe navegar a login con goToLogin', () => {
    spectator.component.goToLogin();
    expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
  });
});
