import { Routes } from '@angular/router';
import { Login } from '@components/system-access/login/login';


export const routes: Routes = [
  // rutas públicas
  {
    //canMatch: [redirectGuard], //TODO: Implementar guard
    path: 'login',
    component: Login,
  },
  { path: '**', redirectTo: 'login' },

  // rutas privadas
];
