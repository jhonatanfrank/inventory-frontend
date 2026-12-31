import { Routes } from '@angular/router';
import { authenticatedGuard } from '../app/views/authentication/login/guards/authenticated.guard';
import { authGuard } from '../app/views/authentication/login/guards/auth.guard';
import { permissionGuard } from '../app/views/authentication/login/guards/permission.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: '',
    loadComponent: () => import('./layout').then(m => m.DefaultLayoutComponent),
    canActivate: [authGuard],
    data: {
      title: 'Inicio'
    },
    children: [
      {
        path: 'dashboard',
        loadChildren: () => import('./views/dashboard/routes').then((m) => m.routes),
        canActivate: [permissionGuard],
        data: { permission: 'dashboard' }
      },
      {
        path: 'profile',
        loadComponent: () => import('./views/profile/profile.component').then((m) => m.ProfileComponent),
        data: { title: 'Mi perfil' }
      },
      {
        path: 'equipment-categories',
        loadChildren: () =>
          import('./views/equipment-categories/routes').then((m) => m.routes),
      },
      {
        path: 'equipment',
        loadChildren: () =>
          import('./views/equipment/routes').then((m) => m.routes),
      },
      {
        path: 'employees',
        loadChildren: () =>
          import('./views/employees/routes').then((m) => m.routes),
      },
      {
        path: 'equipment-assignments',
        loadChildren: () =>
          import('./views/equipment-assignments/routes').then((m) => m.routes),
      },
      {
        path: 'roles',
        loadChildren: () =>
          import('./views/roles/routes').then((m) => m.routes),
      },
    ]
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./views/authentication/login/login.component').then((m) => m.LoginComponent),
    canActivate: [authenticatedGuard],
    data: { title: 'Login Page' }
  },
  {
    path: 'error-pages',
    loadChildren: () => import('./views/error-pages/routes').then(m => m.routes)
  },
  { path: '**', redirectTo: 'dashboard' }
];
