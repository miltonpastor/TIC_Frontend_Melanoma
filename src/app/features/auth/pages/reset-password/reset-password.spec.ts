import { Router } from '@angular/router';
import { createComponentFactory, Spectator, mockProvider } from '@ngneat/spectator/jest';
import { of, throwError } from 'rxjs';
import { fakeAsync, tick, flush } from '@angular/core/testing';
import { ResetPassword } from './reset-password';
import { AuthService } from '../../../../core/services/auth.service';

describe('ResetPassword', () => {
  let spectator: Spectator<ResetPassword>;
  let authService: jest.Mocked<AuthService>;
  let router: jest.Mocked<Router>;

  const createComponent = createComponentFactory({
    component: ResetPassword,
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

    // Mock console.error para no contaminar los tests
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('debe crear el componente', () => {
    expect(spectator.component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('debe obtener email del state y NO redirigir si existe', () => {
      Object.defineProperty(window, 'history', {
        value: { state: { email: 'test@test.com' } },
        writable: true
      });

      spectator.component.ngOnInit();

      expect(spectator.component.email).toBe('test@test.com');
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('debe redirigir a forgot-password si NO hay email', () => {
      Object.defineProperty(window, 'history', {
        value: { state: {} },
        writable: true
      });

      spectator.component.ngOnInit();

      expect(router.navigate).toHaveBeenCalledWith(['/auth/forgot-password']);
    });
  });

  describe('resetPassword', () => {
    beforeEach(() => {
      spectator.component.email = 'test@test.com';
      spectator.component.resetForm.patchValue({
        code: '123456',
        password: 'Test1234!',
        confirmPassword: 'Test1234!'
      });
    });

    it('debe restablecer contraseña exitosamente', fakeAsync(() => {
      authService.resetPassword.mockReturnValue(of({ status: 'success', message: 'Success' }));

      spectator.component.resetPassword();
      tick();

      expect(authService.resetPassword).toHaveBeenCalledWith({
        email: 'test@test.com',
        code: '123456',
        new_password: 'Test1234!'
      });
      expect(spectator.component.status).toBe('success');
      expect(spectator.component.statusMessage).toContain('exitosamente');

      tick(2000);
      expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
      flush();
    }));

    it('debe manejar error con mensaje del backend', fakeAsync(() => {
      const errorResponse = { error: { detail: 'Código inválido' } };
      authService.resetPassword.mockReturnValue(throwError(() => errorResponse));

      spectator.component.resetPassword();
      tick();

      expect(spectator.component.status).toBe('failed');
      expect(spectator.component.statusMessage).toBe('Código inválido');
      flush();
    }));

    it('debe manejar error sin mensaje del backend', fakeAsync(() => {
      authService.resetPassword.mockReturnValue(throwError(() => ({})));

      spectator.component.resetPassword();
      tick();

      expect(spectator.component.status).toBe('failed');
      expect(spectator.component.statusMessage).toContain('Verifica el código');
      flush();
    }));

    it('NO debe enviar si el form es inválido', () => {
      spectator.component.resetForm.patchValue({ code: '' });

      spectator.component.resetPassword();

      expect(authService.resetPassword).not.toHaveBeenCalled();
      expect(spectator.component.resetForm.touched).toBe(true);
    });
  });

  describe('getters', () => {
    it('debe validar contraseña con patrón correcto', () => {
      spectator.component.resetForm.patchValue({ password: 'Test1234!' });
      expect(spectator.component.password?.valid).toBe(true);
    });

    it('debe invalidar contraseña sin mayúscula', () => {
      spectator.component.resetForm.patchValue({ password: 'test1234!' });
      expect(spectator.component.password?.hasError('pattern')).toBe(true);
    });

    it('debe mostrar error de coincidencia de contraseñas', () => {
      spectator.component.resetForm.patchValue({
        password: 'Test1234!',
        confirmPassword: 'Different1!'
      });

      expect(spectator.component.confirmPassword?.hasError('passwordMismatch')).toBe(true);
    });
  });

  it('debe navegar a login con goToLogin', () => {
    spectator.component.goToLogin();
    expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
  });

  it('codeInvalid debe ser false si el campo no está tocado', () => {
    spectator.component.resetForm.patchValue({ code: '' });

    expect(spectator.component.codeInvalid).toBe(false);
  });

  it('codeInvalid debe ser true si el campo está tocado e inválido', () => {
    const code = spectator.component.code;
    code?.markAsTouched();
    code?.setValue('');

    expect(spectator.component.codeInvalid).toBe(true);
  });

  it('passwordInvalid debe ser false cuando la contraseña es válida', () => {
    spectator.component.resetForm.patchValue({
      password: 'Test1234!'
    });

    expect(spectator.component.passwordInvalid).toBe(false);
  });

  it('confirmPasswordInvalid debe ser true si confirmPassword es inválido y tocado', () => {
    const confirm = spectator.component.confirmPassword;
    confirm?.markAsTouched();
    confirm?.setValue('');

    expect(spectator.component.confirmPasswordInvalid).toBe(true);
  });
});
