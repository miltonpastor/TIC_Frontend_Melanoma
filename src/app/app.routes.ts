import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { publicGuard } from './core/guards/public.guard';

export const routes: Routes = [
  // Página de inicio (pública)
  {
    path: '',
    loadComponent: () => import('./features/home/home').then(m => m.HomeComponent)
  },

  // Acerca de (pública)
  {
    path: 'about',
    loadComponent: () => import('./features/about/about').then(m => m.AboutComponent)
  },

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
  { path: '**', redirectTo: '', pathMatch: 'full' },
];

