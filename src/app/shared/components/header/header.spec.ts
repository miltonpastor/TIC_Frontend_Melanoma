import { Spectator, createComponentFactory } from '@ngneat/spectator/jest';
import { Header } from './header';
import { AuthService } from '../../../core/services/auth.service';
import { provideRouter } from '@angular/router';
import { Component } from '@angular/core';
import { of } from 'rxjs';

/**
 * Stub for UserMenuComponent
 * (we only care if it renders or not)
 */
@Component({
  selector: 'app-user-menu',
  standalone: true,
  template: '',
})
class UserMenuStub {}

describe('Header Component', () => {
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
  // BASIC
  // ---------------------------------------------------------------------------

  it('should create the component', () => {
    expect(spectator.component).toBeTruthy();
  });

  it('should have default title', () => {
    expect(spectator.component.title).toBe('Detector Melanoma');
  });

  // ---------------------------------------------------------------------------
  // AUTHENTICATION
  // ---------------------------------------------------------------------------

  it('should return false when user is not authenticated', () => {
    authService.isAuthenticated.mockReturnValue(false);

    expect(spectator.component.isAuthenticated).toBe(false);
  });

  it('should return true when user is authenticated', () => {
    authService.isAuthenticated.mockReturnValue(true);

    expect(spectator.component.isAuthenticated).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // CONDITIONAL RENDERING
  // ---------------------------------------------------------------------------

  it('should show login and register buttons when NOT authenticated', () => {
    authService.isAuthenticated.mockReturnValue(false);
    spectator.detectChanges();

    expect(spectator.query('a[routerLink="/auth/login"]')).toExist();
    expect(spectator.query('a[routerLink="/auth/register"]')).toExist();
    expect(spectator.query('app-user-menu')).not.toExist();
  });

  it('should show user menu when authenticated', () => {
    authService.isAuthenticated.mockReturnValue(true);
    spectator.detectChanges();

    expect(spectator.query('app-user-menu')).toExist();
    expect(spectator.query('a[routerLink="/auth/login"]')).not.toExist();
    expect(spectator.query('a[routerLink="/auth/register"]')).not.toExist();
  });

  // ---------------------------------------------------------------------------
  // ROUTER LINKS
  // ---------------------------------------------------------------------------

  it('should route logo to home when NOT authenticated', () => {
    authService.isAuthenticated.mockReturnValue(false);
    spectator.detectChanges();

    const logoLink = spectator.query('[data-testid="logo-link"]')!;
    expect(logoLink).toHaveAttribute('href', '/');
  });

  it('should route logo to main menu when authenticated', () => {
    authService.isAuthenticated.mockReturnValue(true);
    spectator.detectChanges();

    const logoLink = spectator.query('[data-testid="logo-link"]')!;
    expect(logoLink).toHaveAttribute('href', '/app/main-menu');
  });

  // ---------------------------------------------------------------------------
  // MENU TOGGLE
  // ---------------------------------------------------------------------------

  it('should toggle menu open state', () => {
    expect(spectator.component.isMenuOpen).toBe(false);

    spectator.component.toggleMenu();
    expect(spectator.component.isMenuOpen).toBe(true);

    spectator.component.toggleMenu();
    expect(spectator.component.isMenuOpen).toBe(false);
  });

  it('should open mobile menu when button is clicked', () => {
    const button = spectator.query('[data-testid="mobile-menu-button"]')!;

    spectator.click(button);
    spectator.detectChanges();

    const mobileNav = spectator.query('[data-testid="mobile-nav"]');
    expect(mobileNav).toExist();
    expect(mobileNav).not.toHaveClass('hidden');
    expect(spectator.component.isMenuOpen).toBe(true);
  });

  it('should hide mobile menu when isMenuOpen is false', () => {
    spectator.component.isMenuOpen = false;
    spectator.detectChanges();

    const mobileNav = spectator.query('[data-testid="mobile-nav"]');
    expect(mobileNav).toHaveClass('hidden');
  });

  // ---------------------------------------------------------------------------
  // EDGE CASES
  // ---------------------------------------------------------------------------

  it('should update template when auth state changes at runtime', () => {
    authService.isAuthenticated.mockReturnValue(false);
    spectator.detectChanges();

    expect(spectator.query('app-user-menu')).not.toExist();

    authService.isAuthenticated.mockReturnValue(true);
    spectator.detectChanges();

    expect(spectator.query('app-user-menu')).toExist();
  });
});
