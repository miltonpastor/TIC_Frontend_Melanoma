import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenService } from '../services/token.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const token = tokenService.getIdToken();

  // Endpoints que NO requieren autenticación
  const publicEndpoints = [
    '/auth/register',
    '/auth/login',
    '/auth/confirm-signup',
    '/auth/resend-confirmation',
    '/auth/forgot-password',
    '/auth/reset-password'
  ];

  const isPublicEndpoint = publicEndpoints.some(endpoint => req.url.includes(endpoint));

  // Si hay token y NO es un endpoint público, agregar el header
  if (token && !isPublicEndpoint) {
    const clonedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(clonedRequest);
  }

  return next(req);
};
