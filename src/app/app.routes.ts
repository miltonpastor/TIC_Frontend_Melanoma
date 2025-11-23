import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { publicGuard } from './core/guards/public.guard';

export const routes: Routes = [
  // Rutas públicas (autenticación)
  {
    path: 'auth',
    canActivate: [publicGuard],
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },

  // Rutas privadas (área protegida)
  {
    path: 'app/main-menu',
    canActivate: [authGuard],
    loadComponent: () => import('./features/main-menu/pages/main-menu/main-menu').then(m => m.MainMenu)
  },

  // Redirección por defecto
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
  { path: '**', redirectTo: 'auth/login' },
];

