import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./pages/login.component').then(m => m.LoginComponent) },
  { path: 'register', canActivate: [guestGuard], loadComponent: () => import('./pages/register.component').then(m => m.RegisterComponent) },
  { path: '', pathMatch: 'full', canActivate: [authGuard], loadComponent: () => import('./pages/lobby.component').then(m => m.LobbyComponent) },
  { path: 'room/:code', canActivate: [authGuard], loadComponent: () => import('./pages/room.component').then(m => m.RoomComponent) },
  { path: '**', redirectTo: '' },
];
