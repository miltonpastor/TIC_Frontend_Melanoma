import { createHttpFactory, HttpMethod, SpectatorHttp } from '@ngneat/spectator/jest';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';
import { TokenService } from '../services/token.service';

describe('AuthInterceptor', () => {
  let spectator: SpectatorHttp<HttpClient>;
  const mockToken = 'fake-jwt-token';

  // Creamos el mock explícitamente con Jest
  const mockTokenService = {
    getIdToken: jest.fn()
  };

  const createHttp = createHttpFactory({
    service: HttpClient,
    providers: [
      provideHttpClient(withInterceptors([authInterceptor])),
      provideHttpClientTesting(),
      // Inyectamos el mock manual
      { provide: TokenService, useValue: mockTokenService }
    ]
  });

  beforeEach(() => {
    spectator = createHttp();
    // Limpiamos los mocks antes de cada prueba para evitar contaminación
    jest.clearAllMocks();
  });

  it('debe agregar el header Authorization en endpoints privados cuando hay token', () => {
    // Configuramos el retorno del mock
    mockTokenService.getIdToken.mockReturnValue(mockToken);

    spectator.service.get('/api/private-data').subscribe();

    const req = spectator.expectOne('/api/private-data', HttpMethod.GET);

    expect(req.request.headers.get('Authorization'))
    .toBe(`Bearer ${mockToken}`);
  });

  it('NO debe agregar header en endpoints públicos (ej: login)', () => {
    mockTokenService.getIdToken.mockReturnValue(mockToken);

    spectator.service.post('/auth/login', {}).subscribe();

    const req = spectator.expectOne('/auth/login', HttpMethod.POST);
    expect(req.request.headers.has('Authorization')).toBeFalsy();
  });

  it('NO debe agregar header si no existe el token', () => {
    mockTokenService.getIdToken.mockReturnValue(null);

    spectator.service.get('/api/private-data').subscribe();

    const req = spectator.expectOne('/api/private-data', HttpMethod.GET);
    expect(req.request.headers.has('Authorization')).toBeFalsy();
  });
});
