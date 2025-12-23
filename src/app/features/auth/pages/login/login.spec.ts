import { Router } from '@angular/router';
import { createRoutingFactory, Spectator, mockProvider } from '@ngneat/spectator/jest';
import { of, throwError } from 'rxjs';
import { fakeAsync, tick, flush } from '@angular/core/testing';
import { Login } from './login';
import { AuthService } from '../../../../core/services/auth.service';

describe('Login', () => {
  let spectator: Spectator<Login>;
  let authService: jest.Mocked<AuthService>;
  let router: jest.Mocked<Router>;

  const createComponent = createRoutingFactory({
    component: Login,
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

  describe('loginUser', () => {
    beforeEach(() => {
      spectator.component.accessForm.patchValue({
        email: 'test@test.com',
        password: 'Test1234!'
      });
    });

    it('debe iniciar sesión exitosamente y redirigir', fakeAsync(() => {
      authService.login.mockReturnValue(of({id_token: 'token', access_token: 'access', refresh_token: 'refresh', expires_in: 3600, token_type: 'Bearer', status: 'success', message: 'Login successful' }));
      spectator.component.loginUser();
      tick();

      expect(authService.login).toHaveBeenCalledWith({
        email: 'test@test.com',
        password: 'Test1234!'
      });
      expect(spectator.component.status).toBe('success');
      expect(router.navigate).toHaveBeenCalledWith(['/app/main-menu']);
      flush();
    }));

    it('debe manejar error de login', fakeAsync(() => {
      authService.login.mockReturnValue(throwError(() => ({ error: 'Invalid credentials' })));

      spectator.component.loginUser();
      tick();

      expect(spectator.component.status).toBe('failed');
      expect(spectator.component.statusMessage).toContain('Verifica tus credenciales');
      flush();
    }));

    it('NO debe enviar si el form es inválido', () => {
      spectator.component.accessForm.patchValue({ email: 'invalid' });

      spectator.component.loginUser();

      expect(authService.login).not.toHaveBeenCalled();
      expect(spectator.component.accessForm.touched).toBe(true);
    });
  });

  describe('validaciones', () => {
    it('debe validar email con patrón correcto', () => {
      spectator.component.accessForm.patchValue({ email: 'test@test.com' });
      expect(spectator.component.email?.valid).toBe(true);
    });

    it('debe invalidar email con formato incorrecto', () => {
      spectator.component.accessForm.patchValue({ email: 'invalid-email' });
      expect(spectator.component.email?.hasError('pattern')).toBe(true);
    });

    it('debe requerir email', () => {
      spectator.component.accessForm.patchValue({ email: '' });
      expect(spectator.component.email?.hasError('required')).toBe(true);
    });

    it('debe validar contraseña con mínimo 8 caracteres', () => {
      spectator.component.accessForm.patchValue({ password: 'Test1234' });
      expect(spectator.component.password?.valid).toBe(true);
    });

    it('debe invalidar contraseña menor a 8 caracteres', () => {
      spectator.component.accessForm.patchValue({ password: 'Test123' });
      expect(spectator.component.password?.hasError('pattern')).toBe(true);
    });

    it('debe requerir contraseña', () => {
      spectator.component.accessForm.patchValue({ password: '' });
      expect(spectator.component.password?.hasError('required')).toBe(true);
    });
  });

  describe('getters de validación', () => {
    it('emailInvalid debe retornar true cuando email es tocado e inválido', () => {
      spectator.component.accessForm.patchValue({ email: 'invalid' });
      spectator.component.email?.markAsTouched();

      expect(spectator.component.emailInvalid).toBe(true);
    });

    it('emailInvalid debe retornar false cuando email es válido', () => {
      spectator.component.accessForm.patchValue({ email: 'test@test.com' });
      spectator.component.email?.markAsTouched();

      expect(spectator.component.emailInvalid).toBe(false);
    });

    it('passwordInvalid debe retornar true cuando password es tocado e inválido', () => {
      spectator.component.accessForm.patchValue({ password: 'short' });
      spectator.component.password?.markAsTouched();

      expect(spectator.component.passwordInvalid).toBe(true);
    });

    it('passwordInvalid debe retornar false cuando password es válido', () => {
      spectator.component.accessForm.patchValue({ password: 'ValidPass123' });
      spectator.component.password?.markAsTouched();

      expect(spectator.component.passwordInvalid).toBe(false);
    });
  });

  it('debe navegar a register con register()', () => {
    spectator.component.register();
    expect(router.navigate).toHaveBeenCalledWith(['/auth/register']);
  });
});
