import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { TokenService } from '../services/token.service';

export const publicGuard: CanActivateFn = (route, state) => {
  const tokenService = inject(TokenService);
  const router = inject(Router);

  if (tokenService.isAuthenticated()) {
    // Si está autenticado, redirigir al menú principal
    router.navigate(['/app/main-menu']);
    return false;
  }

  // Si no está autenticado, permitir acceso a rutas públicas
  return true;
};
