import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { publicGuard } from './core/guards/public.guard';

export const routes: Routes = [
  // --------------------------
  // Rutas públicas
  // --------------------------

  // Página de inicio (home)
  {
    path: '',
    canActivate: [publicGuard],
    loadComponent: () => import('./features/home/home').then(m => m.HomeComponent)
  },
  // Rutas autenticación login y registro
  {
    path: 'auth',
    canActivate: [publicGuard],
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },

  // --------------------------
  // Rutas informativas
  // --------------------------

  // Acerca de
  {
    path: 'about',
    loadComponent: () => import('./features/about/about').then(m => m.AboutComponent)
  },

  // --------------------------
  // Rutas privadas
  // --------------------------

  // Menú principal (app)
  {
    path: 'app/main-menu',
    canActivate: [authGuard],
    loadComponent: () => import('./features/main-menu/pages/main-menu/main-menu').then(m => m.MainMenu)
  },

  // Redirección por defecto
  { path: '**', redirectTo: '', pathMatch: 'full' },
];

