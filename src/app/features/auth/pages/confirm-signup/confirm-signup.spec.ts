import { Router } from '@angular/router';
import { createComponentFactory, Spectator, mockProvider } from '@ngneat/spectator/jest';
import { of, throwError } from 'rxjs';
import { fakeAsync, tick, flush } from '@angular/core/testing';
import { ConfirmSignup } from './confirm-signup';
import { AuthService } from '../../../../core/services/auth.service';

describe('ConfirmSignup', () => {
  let spectator: Spectator<ConfirmSignup>;
  let authService: jest.Mocked<AuthService>;
  let router: jest.Mocked<Router>;

  const createComponent = createComponentFactory({
    component: ConfirmSignup,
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

  describe('constructor y ngOnInit', () => {
    it('debe obtener email del navigation state en constructor', () => {
      // Simular el estado del navegador ANTES de crear el componente
      const stateSpy = jest.spyOn(window.history, 'state', 'get');
      stateSpy.mockReturnValue({ email: 'test@test.com' });

      // Crear el componente después de configurar el spy
      spectator = createComponent();

      expect(spectator.component.email).toBe('test@test.com');

      // Limpiar el spy
      stateSpy.mockRestore();
    });

    it('debe redirigir a register si NO hay email en ngOnInit', () => {
      spectator.component.email = '';

      spectator.component.ngOnInit();

      expect(router.navigate).toHaveBeenCalledWith(['/auth/register']);
    });

    it('NO debe redirigir si hay email en ngOnInit', () => {
      spectator.component.email = 'test@test.com';

      spectator.component.ngOnInit();

      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('confirmSignup', () => {
    beforeEach(() => {
      spectator.component.email = 'test@test.com';
      spectator.component.confirmForm.patchValue({
        code: '123456'
      });
    });

    it('debe confirmar cuenta exitosamente y redirigir', fakeAsync(() => {
      authService.confirmSignup.mockReturnValue(of({ status: 'success', message: 'Cuenta confirmada' }));

      spectator.component.confirmSignup();
      tick();

      expect(authService.confirmSignup).toHaveBeenCalledWith({
        email: 'test@test.com',
        code: '123456'
      });
      expect(spectator.component.status).toBe('success');
      expect(spectator.component.statusMessage).toBe('Cuenta confirmada');

      tick(2000);
      expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
      flush();
    }));

    it('debe usar mensaje por defecto si no viene del backend', fakeAsync(() => {
      authService.confirmSignup.mockReturnValue(of({ status: 'success', message: '' }));

      spectator.component.confirmSignup();
      tick();

      expect(spectator.component.statusMessage).toBe('Cuenta confirmada exitosamente');
      flush();
    }));

    it('debe manejar error con mensaje del backend', fakeAsync(() => {
      const errorResponse = { error: { detail: 'Código expirado' } };
      authService.confirmSignup.mockReturnValue(throwError(() => errorResponse));

      spectator.component.confirmSignup();
      tick();

      expect(spectator.component.status).toBe('failed');
      expect(spectator.component.statusMessage).toBe('Código expirado');
      flush();
    }));

    it('debe manejar error sin mensaje del backend', fakeAsync(() => {
      authService.confirmSignup.mockReturnValue(throwError(() => ({})));

      spectator.component.confirmSignup();
      tick();

      expect(spectator.component.status).toBe('failed');
      expect(spectator.component.statusMessage).toContain('Código inválido');
      flush();
    }));

    it('NO debe enviar si el form es inválido', () => {
      spectator.component.confirmForm.patchValue({ code: '' });

      spectator.component.confirmSignup();

      expect(authService.confirmSignup).not.toHaveBeenCalled();
      expect(spectator.component.confirmForm.touched).toBe(true);
    });
  });

  describe('resendCode', () => {
    beforeEach(() => {
      spectator.component.email = 'test@test.com';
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


    it('debe manejar error con mensaje del backend', fakeAsync(() => {
      const errorResponse = { error: { detail: 'Demasiados intentos' } };
      authService.resendConfirmation.mockReturnValue(throwError(() => errorResponse));

      spectator.component.resendCode();
      tick();

      expect(spectator.component.status).toBe('failed');
      expect(spectator.component.statusMessage).toBe('Demasiados intentos');
      flush();
    }));

  });

  describe('validaciones', () => {
    it('debe validar código con longitud correcta', () => {
      spectator.component.confirmForm.patchValue({ code: '123456' });
      expect(spectator.component.code?.valid).toBe(true);
    });

    it('debe requerir código', () => {
      spectator.component.confirmForm.patchValue({ code: '' });
      expect(spectator.component.code?.hasError('required')).toBe(true);
    });
  });

  describe('getters de validación', () => {
    it('codeInvalid debe retornar true cuando código es tocado e inválido', () => {
      spectator.component.confirmForm.patchValue({ code: '123' });
      spectator.component.code?.markAsTouched();

      expect(spectator.component.codeInvalid).toBe(true);
    });

    it('codeInvalid debe retornar false cuando código es válido', () => {
      spectator.component.confirmForm.patchValue({ code: '123456' });
      spectator.component.code?.markAsTouched();

      expect(spectator.component.codeInvalid).toBe(false);
    });
  });

  it('debe navegar a login con goToLogin', () => {
    spectator.component.goToLogin();
    expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
  });
});
