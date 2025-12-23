import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { publicGuard } from './public.guard';
import { TokenService } from '../services/token.service';

describe('publicGuard', () => {
  let tokenService: jest.Mocked<TokenService>;
  let router: jest.Mocked<Router>;

  beforeEach(() => {
    tokenService = {
      isAuthenticated: jest.fn(),
    } as any;

    router = {
      navigate: jest.fn(),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        { provide: TokenService, useValue: tokenService },
        { provide: Router, useValue: router },
      ],
    });
  });

  it('Deberia permitir el acceso cuando el usuario NO está autenticado', () => {
    tokenService.isAuthenticated.mockReturnValue(false);

    const result = TestBed.runInInjectionContext(() =>
      publicGuard({} as any, {} as any)
    );

    expect(result).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('Debería denegar el acceso y redirigir al menú principal cuando el usuario está autenticado', () => {
    tokenService.isAuthenticated.mockReturnValue(true);

    const result = TestBed.runInInjectionContext(() =>
      publicGuard({} as any, {} as any)
    );

    expect(result).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/app/main-menu']);
  });
});
