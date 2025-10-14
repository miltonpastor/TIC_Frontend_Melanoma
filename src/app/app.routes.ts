import { Routes } from '@angular/router';
import { MainMenu } from '@components/main-menu/main-menu';
import { Login } from '@components/system-access/login/login';


export const routes: Routes = [
  // rutas públicas
  {
    //canMatch: [redirectGuard], //TODO: Implementar guard
    path: 'login',
    component: Login,
  },
  {
    path: 'main-menu',
    component: MainMenu
  },
  { path: '**', redirectTo: 'login' },

  // rutas privadas
];
