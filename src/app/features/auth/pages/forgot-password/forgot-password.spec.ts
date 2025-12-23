import { Router } from '@angular/router';
import { createComponentFactory, Spectator, mockProvider } from '@ngneat/spectator/jest';
import { of, throwError } from 'rxjs';
import { fakeAsync, tick, flush } from '@angular/core/testing';
import { ForgotPassword } from './forgot-password';
import { AuthService } from '../../../../core/services/auth.service';

describe('ForgotPassword', () => {
  let spectator: Spectator<ForgotPassword>;
  let authService: jest.Mocked<AuthService>;
  let router: jest.Mocked<Router>;

  const createComponent = createComponentFactory({
    component: ForgotPassword,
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

  describe('sendResetLink', () => {
    beforeEach(() => {
      spectator.component.forgotForm.patchValue({
        email: 'test@test.com'
      });
    });

    it('debe enviar código exitosamente y redirigir', fakeAsync(() => {
      authService.forgotPassword.mockReturnValue(of({ status: 'success', message: 'Code sent' }));

      spectator.component.sendResetLink();
      tick();

      expect(authService.forgotPassword).toHaveBeenCalledWith({ email: 'test@test.com' });
      expect(spectator.component.status).toBe('success');
      expect(spectator.component.statusMessage).toContain('código de recuperación');

      tick(2000);
      expect(router.navigate).toHaveBeenCalledWith(['/auth/reset-password'], {
        state: { email: 'test@test.com' }
      });
      flush();
    }));

    it('debe manejar error con mensaje del backend', fakeAsync(() => {
      const errorResponse = { error: { detail: 'Usuario no encontrado' } };
      authService.forgotPassword.mockReturnValue(throwError(() => errorResponse));

      spectator.component.sendResetLink();
      tick();

      expect(spectator.component.status).toBe('failed');
      expect(spectator.component.statusMessage).toBe('Usuario no encontrado');
      flush();
    }));

    it('debe manejar error sin mensaje del backend', fakeAsync(() => {
      authService.forgotPassword.mockReturnValue(throwError(() => ({})));

      spectator.component.sendResetLink();
      tick();

      expect(spectator.component.status).toBe('failed');
      expect(spectator.component.statusMessage).toContain('Error al enviar el código');
      flush();
    }));

    it('NO debe enviar si el form es inválido', () => {
      spectator.component.forgotForm.patchValue({ email: 'invalid' });

      spectator.component.sendResetLink();

      expect(authService.forgotPassword).not.toHaveBeenCalled();
      expect(spectator.component.forgotForm.touched).toBe(true);
    });
  });

  describe('resendCode', () => {
    beforeEach(() => {
      spectator.component.forgotForm.patchValue({
        email: 'test@test.com'
      });
    });

    it('debe reenviar código exitosamente', fakeAsync(() => {
      authService.resendConfirmation.mockReturnValue(of({ status: 'success', message: 'Código reenviado' }));

      spectator.component.resendCode();
      tick();

      expect(authService.resendConfirmation).toHaveBeenCalledWith({ email: 'test@test.com' });
      expect(spectator.component.status).toBe('success');
      expect(spectator.component.statusMessage).toBe('Código reenviado');

      tick(3000);
      expect(spectator.component.status).toBe('init');
      expect(spectator.component.statusMessage).toBe('');
      flush();
    }));

    it('debe usar mensaje por defecto si no viene del backend', fakeAsync(() => {
      authService.resendConfirmation.mockReturnValue(of({ status: 'success', message: '' }));

      spectator.component.resendCode();
      tick();

      expect(spectator.component.statusMessage).toBe('Código reenviado exitosamente');
      flush();
    }));

    it('debe manejar error con mensaje del backend', fakeAsync(() => {
      const errorResponse = { error: { detail: 'Demasiados intentos' } };
      authService.resendConfirmation.mockReturnValue(throwError(() => errorResponse));

      spectator.component.resendCode();
      tick();

      expect(spectator.component.status).toBe('failed');
      expect(spectator.component.statusMessage).toBe('Demasiados intentos');
      flush();
    }));

    it('debe manejar error sin mensaje del backend', fakeAsync(() => {
      authService.resendConfirmation.mockReturnValue(throwError(() => ({})));

      spectator.component.resendCode();
      tick();

      expect(spectator.component.status).toBe('failed');
      expect(spectator.component.statusMessage).toContain('Error al reenviar el código');
      flush();
    }));
  });

  describe('validaciones', () => {
    it('debe validar email con patrón correcto', () => {
      spectator.component.forgotForm.patchValue({ email: 'test@test.com' });
      expect(spectator.component.email?.valid).toBe(true);
    });

    it('debe invalidar email con formato incorrecto', () => {
      spectator.component.forgotForm.patchValue({ email: 'invalid-email' });
      expect(spectator.component.email?.hasError('pattern')).toBe(true);
    });

    it('debe requerir email', () => {
      spectator.component.forgotForm.patchValue({ email: '' });
      expect(spectator.component.email?.hasError('required')).toBe(true);
    });
  });

  describe('getters de validación', () => {
    it('emailInvalid debe retornar true cuando email es tocado e inválido', () => {
      spectator.component.forgotForm.patchValue({ email: 'invalid' });
      spectator.component.email?.markAsTouched();

      expect(spectator.component.emailInvalid).toBe(true);
    });

    it('emailInvalid debe retornar false cuando email es válido', () => {
      spectator.component.forgotForm.patchValue({ email: 'test@test.com' });
      spectator.component.email?.markAsTouched();

      expect(spectator.component.emailInvalid).toBe(false);
    });
  });

  it('debe navegar a login con goToLogin', () => {
    spectator.component.goToLogin();
    expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
  });
});
