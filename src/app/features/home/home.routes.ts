import { Routes } from '@angular/router';
import { MainMenu } from './pages/main-menu/main-menu';

export const HOME_ROUTES: Routes = [
  {
    path: 'main-menu',
    component: MainMenu,
  },
  // Futuras rutas del área privada: dashboard, profile, settings, etc.
];
