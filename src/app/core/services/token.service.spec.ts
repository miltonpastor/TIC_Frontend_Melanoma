import { createServiceFactory, SpectatorService } from '@ngneat/spectator/jest';
import { TokenService } from './token.service';

describe('TokenService', () => {
  let spectator: SpectatorService<TokenService>;

  const createService = createServiceFactory(TokenService);

  beforeEach(() => {
    spectator = createService();
    localStorage.clear(); // Limpiar el storage antes de cada prueba
    jest.clearAllMocks();
  });

  it('debe guardar los tokens en localStorage', () => {
    spectator.service.saveTokens('access', 'id', 'refresh');

    expect(localStorage.getItem('access_token')).toBe('access');
    expect(localStorage.getItem('id_token')).toBe('id');
    expect(localStorage.getItem('refresh_token')).toBe('refresh');
  });

  it('no debe guardar el refresh_token si es opcional/nulo', () => {
    spectator.service.saveTokens('access', 'id');

    expect(localStorage.getItem('refresh_token')).toBeNull();
  });

  it('debe recuperar los tokens correctamente', () => {
    localStorage.setItem('id_token', 'fake-id');

    expect(spectator.service.getIdToken()).toBe('fake-id');
  });

  it('debe eliminar todos los tokens al llamar a clearTokens()', () => {
    localStorage.setItem('access_token', 'test');
    localStorage.setItem('id_token', 'test');

    spectator.service.clearTokens();

    expect(localStorage.getItem('access_token')).toBeNull();
    expect(localStorage.getItem('id_token')).toBeNull();
    expect(localStorage.getItem('refresh_token')).toBeNull();
  });

  it('debe retornar true en isAuthenticated si existe el access_token', () => {
    localStorage.setItem('access_token', 'existe');
    expect(spectator.service.isAuthenticated()).toBe(true);

    localStorage.clear();
    expect(spectator.service.isAuthenticated()).toBe(false);
  });
});
