import { Spectator, createComponentFactory } from '@ngneat/spectator/jest';
import { Header } from './header';
import { AuthService } from '../../../core/services/auth.service';
import { provideRouter } from '@angular/router';
import { Component } from '@angular/core';
import { of } from 'rxjs';

/**
 * Stub para UserMenuComponent
 * (solo nos interesa saber si se renderiza o no)
 */
@Component({
  selector: 'app-user-menu',
  standalone: true,
  template: '',
})
class UserMenuStub {}

describe('Componente Header', () => {
  let spectator: Spectator<Header>;
  let authService: jest.Mocked<AuthService>;

  const createComponent = createComponentFactory({
    component: Header,
    imports: [
      UserMenuStub,
    ],
    providers: [
      provideRouter([])
    ],
    mocks: [AuthService],
  });

  beforeEach(() => {
    spectator = createComponent();
    authService = spectator.inject(AuthService) as jest.Mocked<AuthService>;

    authService.isAuthenticated.mockReturnValue(false);
    authService.me.mockReturnValue(
      of({ email: 'test@test.com' } as any)
    );
  });

  // ---------------------------------------------------------------------------
  // BÁSICO
  // ---------------------------------------------------------------------------

  it('debe crear el componente', () => {
    expect(spectator.component).toBeTruthy();
  });

  it('debe tener el título por defecto', () => {
    expect(spectator.component.title).toBe('Detector Melanoma');
  });

  // ---------------------------------------------------------------------------
  // AUTENTICACIÓN
  // ---------------------------------------------------------------------------

  it('debe retornar false cuando el usuario NO está autenticado', () => {
    authService.isAuthenticated.mockReturnValue(false);

    expect(spectator.component.isAuthenticated).toBe(false);
  });

  it('debe retornar true cuando el usuario está autenticado', () => {
    authService.isAuthenticated.mockReturnValue(true);

    expect(spectator.component.isAuthenticated).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // RENDERIZADO CONDICIONAL
  // ---------------------------------------------------------------------------

  it('debe mostrar los botones de login y registro cuando NO está autenticado', () => {
    authService.isAuthenticated.mockReturnValue(false);
    spectator.detectChanges();

    expect(spectator.query('a[routerLink="/auth/login"]')).toExist();
    expect(spectator.query('a[routerLink="/auth/register"]')).toExist();
    expect(spectator.query('app-user-menu')).not.toExist();
  });

  it('debe mostrar el menú de usuario cuando está autenticado', () => {
    authService.isAuthenticated.mockReturnValue(true);
    spectator.detectChanges();

    expect(spectator.query('app-user-menu')).toExist();
    expect(spectator.query('a[routerLink="/auth/login"]')).not.toExist();
    expect(spectator.query('a[routerLink="/auth/register"]')).not.toExist();
  });

  // ---------------------------------------------------------------------------
  // ENLACES DEL ROUTER
  // ---------------------------------------------------------------------------

  it('el logo debe redirigir a home cuando NO está autenticado', () => {
    authService.isAuthenticated.mockReturnValue(false);
    spectator.detectChanges();

    const logoLink = spectator.query('[data-testid="logo-link"]')!;
    expect(logoLink).toHaveAttribute('href', '/');
  });

  it('el logo debe redirigir al menú principal cuando está autenticado', () => {
    authService.isAuthenticated.mockReturnValue(true);
    spectator.detectChanges();

    const logoLink = spectator.query('[data-testid="logo-link"]')!;
    expect(logoLink).toHaveAttribute('href', '/app/main-menu');
  });

  // ---------------------------------------------------------------------------
  // TOGGLE DEL MENÚ
  // ---------------------------------------------------------------------------

  it('debe alternar el estado de apertura del menú', () => {
    expect(spectator.component.isMenuOpen).toBe(false);

    spectator.component.toggleMenu();
    expect(spectator.component.isMenuOpen).toBe(true);

    spectator.component.toggleMenu();
    expect(spectator.component.isMenuOpen).toBe(false);
  });


  it('debe ocultar el menú móvil cuando isMenuOpen es false', () => {
    spectator.component.isMenuOpen = false;
    spectator.detectChanges();

    const mobileNav = spectator.query('[data-testid="mobile-nav"]');
    expect(mobileNav).toHaveClass('hidden');
  });
});
