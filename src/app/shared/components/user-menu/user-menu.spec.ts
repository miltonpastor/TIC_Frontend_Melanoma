import { Spectator, createComponentFactory } from '@ngneat/spectator/jest';
import { UserMenuComponent } from './user-menu';
import { AuthService } from '../../../core/services/auth.service';
import { of, throwError } from 'rxjs';

describe('UserMenuComponent', () => {
  let spectator: Spectator<UserMenuComponent>;
  let authService: jest.Mocked<AuthService>;

  const mockUser = {
    email: 'test@example.com',
    id: '123',
    name: 'Test User'
  };

  const createComponent = createComponentFactory({
    component: UserMenuComponent,
    mocks: [AuthService],
  });

  beforeEach(() => {
    spectator = createComponent();
    authService = spectator.inject(AuthService) as jest.Mocked<AuthService>;
  });

  // ---------------------------------------------------------------------------
  // BASIC
  // ---------------------------------------------------------------------------

  it('should create the component', () => {
    expect(spectator.component).toBeTruthy();
  });

  // ---------------------------------------------------------------------------
  // INITIALIZATION
  // ---------------------------------------------------------------------------

  it('should load user info on init when authenticated', () => {
    authService.isAuthenticated.mockReturnValue(true);
    authService.me.mockReturnValue(of(mockUser as any));

    spectator.component.ngOnInit();

    expect(authService.me).toHaveBeenCalled();
    expect(spectator.component.userEmail).toBe('test@example.com');
  });

  it('should not load user info on init when NOT authenticated', () => {
    authService.isAuthenticated.mockReturnValue(false);

    spectator.component.ngOnInit();

    expect(authService.me).not.toHaveBeenCalled();
    expect(spectator.component.userEmail).toBeNull();
  });

  it('should handle error when loading user info', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
    const error = new Error('API Error');

    authService.isAuthenticated.mockReturnValue(true);
    authService.me.mockReturnValue(throwError(() => error));

    spectator.component.ngOnInit();

    expect(consoleSpy).toHaveBeenCalledWith(
      'Error al cargar información del usuario:',
      error
    );
    expect(spectator.component.userEmail).toBeNull();

    consoleSpy.mockRestore();
  });

  // ---------------------------------------------------------------------------
  // AUTHENTICATION GETTER
  // ---------------------------------------------------------------------------

  it('should return true when user is authenticated', () => {
    authService.isAuthenticated.mockReturnValue(true);

    expect(spectator.component.isAuthenticated).toBe(true);
  });

  it('should return false when user is NOT authenticated', () => {
    authService.isAuthenticated.mockReturnValue(false);

    expect(spectator.component.isAuthenticated).toBe(false);
  });

  // ---------------------------------------------------------------------------
  // USER EMAIL DISPLAY
  // ---------------------------------------------------------------------------

  it('should display user email when loaded', () => {
    spectator.component.userEmail = 'test@example.com';
    spectator.detectChanges();

    // Abrir el menú para que el contenido se renderice
    const menuTrigger = spectator.query('button[mat-icon-button]');
    spectator.click(menuTrigger!);
    spectator.detectChanges();

    expect(spectator.query('.text-xs.text-text-muted')).toHaveText('test@example.com');
  });

  it('should display "Cargando..." when user email is null', () => {
    spectator.component.userEmail = null;
    spectator.detectChanges();

    // Abrir el menú para que el contenido se renderice
    const menuTrigger = spectator.query('button[mat-icon-button]');
    spectator.click(menuTrigger!);
    spectator.detectChanges();

    expect(spectator.query('.text-xs.text-text-muted')).toHaveText('Cargando...');
  });

  // ---------------------------------------------------------------------------
  // MENU TRIGGER BUTTON
  // ---------------------------------------------------------------------------

  it('should render menu trigger button with account icon', () => {
    const button = spectator.query('button[mat-icon-button]');
    const icon = spectator.query('mat-icon');

    expect(button).toExist();
    expect(button).toHaveAttribute('aria-label', 'Menú de usuario');
    expect(icon).toHaveText('account_circle');
  });

  // ---------------------------------------------------------------------------
  // LOGOUT FUNCTIONALITY
  // ---------------------------------------------------------------------------

  it('should call authService.logout when logout button is clicked', () => {
    authService.logout = jest.fn();

    spectator.component.logout();

    expect(authService.logout).toHaveBeenCalled();
  });

  it('should have logout button in menu with correct text and icon', () => {
    // Abrir el menú para que el contenido se renderice
    const menuTrigger = spectator.query('button[mat-icon-button]');
    spectator.click(menuTrigger!);
    spectator.detectChanges();

    const logoutButton = spectator.query('button[mat-menu-item]');
    const logoutIcon = logoutButton?.querySelector('mat-icon');
    const logoutText = logoutButton?.querySelector('span');

    expect(logoutButton).toExist();
    expect(logoutIcon).toHaveText('logout');
    expect(logoutText).toHaveText('Cerrar sesión');
  });

  // ---------------------------------------------------------------------------
  // USER INFO SECTION
  // ---------------------------------------------------------------------------

  it('should display user icon in menu header', () => {
    // Abrir el menú para que el contenido se renderice
    const menuTrigger = spectator.query('button[mat-icon-button]');
    spectator.click(menuTrigger!);
    spectator.detectChanges();

    const userIcon = spectator.query('.bg-primary-100 mat-icon');

    expect(userIcon).toExist();
    expect(userIcon).toHaveText('person');
  });

  it('should display "Usuario" label in menu header', () => {
    // Abrir el menú para que el contenido se renderice
    const menuTrigger = spectator.query('button[mat-icon-button]');
    spectator.click(menuTrigger!);
    spectator.detectChanges();

    const userLabel = spectator.query('.text-sm.font-semibold');

    expect(userLabel).toExist();
    expect(userLabel).toHaveText('Usuario');
  });

  // ---------------------------------------------------------------------------
  // INTEGRATION TESTS
  // ---------------------------------------------------------------------------

  it('should display user email after successful initialization', () => {
    authService.isAuthenticated.mockReturnValue(true);
    authService.me.mockReturnValue(of(mockUser as any));

    spectator.component.ngOnInit();
    spectator.detectChanges();

    // Abrir el menú para que el contenido se renderice
    const menuTrigger = spectator.query('button[mat-icon-button]');
    spectator.click(menuTrigger!);
    spectator.detectChanges();

    expect(spectator.query('.text-xs.text-text-muted')).toHaveText('test@example.com');
  });

  it('should update UI when userEmail changes', () => {
    spectator.component.userEmail = null;
    spectator.detectChanges();

    // Abrir el menú
    const menuTrigger = spectator.query('button[mat-icon-button]');
    spectator.click(menuTrigger!);
    spectator.detectChanges();

    expect(spectator.query('.text-xs.text-text-muted')).toHaveText('Cargando...');

    spectator.component.userEmail = 'newemail@example.com';
    spectator.detectChanges();
    expect(spectator.query('.text-xs.text-text-muted')).toHaveText('newemail@example.com');
  });

  // ---------------------------------------------------------------------------
  // EDGE CASES
  // ---------------------------------------------------------------------------

  it('should handle empty email from API', () => {
    authService.isAuthenticated.mockReturnValue(true);
    authService.me.mockReturnValue(of({ email: '' } as any));

    spectator.component.ngOnInit();
    spectator.detectChanges();

    expect(spectator.component.userEmail).toBe('');
  });

  it('should not crash if me() returns null email', () => {
    authService.isAuthenticated.mockReturnValue(true);
    authService.me.mockReturnValue(of({ email: null } as any));

    spectator.component.ngOnInit();

    expect(spectator.component.userEmail).toBeNull();
  });
});
