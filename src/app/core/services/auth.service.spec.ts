import { createHttpFactory, HttpMethod, SpectatorHttp } from '@ngneat/spectator/jest';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { TokenService } from './token.service';
import { Global } from './global';

// Mocks simples con Jest para evitar conflictos con Jasmine
const mockTokenService = {
  saveTokens: jest.fn(),
  clearTokens: jest.fn(),
  isAuthenticated: jest.fn()
};

const mockRouter = {
  navigate: jest.fn()
};

describe('AuthService', () => {
  let spectator: SpectatorHttp<AuthService>;
  const apiUrl = `${Global.url}/auth`;

  const createHttp = createHttpFactory({
    service: AuthService,
    providers: [
      { provide: TokenService, useValue: mockTokenService },
      { provide: Router, useValue: mockRouter }
    ]
  });

  beforeEach(() => {
    spectator = createHttp();
    jest.clearAllMocks(); // Limpiar llamadas anteriores
  });

  // CASO 1: Login (HTTP + Lógica de guardado)
  it('debe hacer login y guardar los tokens automáticamente', () => {
    const mockResponse = { access_token: 'a', id_token: 'b', refresh_token: 'c' };
    const loginData = { email: 'test@test.com', password: '123' };

    // Suscribirse para disparar la petición
    spectator.service.login(loginData).subscribe();

    // 1. Verificar la petición HTTP
    const req = spectator.expectOne(`${apiUrl}/login`, HttpMethod.POST);
    expect(req.request.body).toEqual(loginData);

    // 2. Simular respuesta del servidor (Flush)
    req.flush(mockResponse);

    // 3. Verificar que el tap funcionó (Side Effect)
    expect(mockTokenService.saveTokens).toHaveBeenCalledWith('a', 'b', 'c');
  });

  // CASO 2: Logout (Lógica de limpieza y redirección)
  it('debe limpiar tokens y redirigir al login al cerrar sesión', () => {
    spectator.service.logout();

    expect(mockTokenService.clearTokens).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/auth/login']);
  });

  // CASO 3: Peticiones POST simples (Register, ForgotPassword, etc.)
  // Al probar una, validamos que la construcción de URL y headers base funcionan.
  it('debe enviar la petición de registro correctamente', () => {
    const registerData = { email: 'new@test.com', password: '123', name: 'User' };

    spectator.service.register(registerData as any).subscribe();

    const req = spectator.expectOne(`${apiUrl}/register`, HttpMethod.POST);
    expect(req.request.body).toEqual(registerData);
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
    req.flush({});
  });

  // CASO 4: Obtener usuario actual (GET)
  it('debe obtener la información del usuario (me)', () => {
    spectator.service.me().subscribe();

    spectator.expectOne(`${apiUrl}/me`, HttpMethod.GET);
  });

  // CASO 5: Proxy de autenticación
  it('debe verificar si está autenticado a través de TokenService', () => {
    mockTokenService.isAuthenticated.mockReturnValue(true);

    expect(spectator.service.isAuthenticated()).toBe(true);
    expect(mockTokenService.isAuthenticated).toHaveBeenCalled();
  });

  it('debe enviar forgotPassword correctamente', () => {
    const data = { email: 'test@test.com' };

    spectator.service.forgotPassword(data as any).subscribe();

    const req = spectator.expectOne(`${apiUrl}/forgot-password`, HttpMethod.POST);
    expect(req.request.body).toEqual(data);
  });

  it('debe enviar la petición confirmSignup correctamente', () => {
    const data = {
      email: 'test@test.com',
      code: '123456'
    };

    spectator.service.confirmSignup(data as any).subscribe();

    const req = spectator.expectOne(`${apiUrl}/confirm-signup`, HttpMethod.POST);
    expect(req.request.body).toEqual(data);
    expect(req.request.headers.get('Content-Type')).toBe('application/json');

    req.flush({ status: 'ok' });
  });
});
