import { Routes } from '@angular/router';
import { permissionGuard } from '../authentication/login/guards/permission.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    loadComponent: () =>
      import('./list/role-list.component').then((module) => module.RoleListComponent),
    canActivate: [permissionGuard],
    data: {
      title: 'Roles y permisos',
      permission: 'list_role',
    },
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./form/role-form.component').then((module) => module.RoleFormComponent),
    canActivate: [permissionGuard],
    data: {
      title: 'Crear rol',
      permission: 'create_role',
    },
  },
  {
    path: 'update/:id',
    loadComponent: () =>
      import('./form/role-form.component').then((module) => module.RoleFormComponent),
    canActivate: [permissionGuard],
    data: {
      title: 'Editar rol',
      permission: 'update_role',
    },
  },
  {
    path: 'read/:id',
    loadComponent: () =>
      import('./read/role-read.component').then((module) => module.RoleReadComponent),
    canActivate: [permissionGuard],
    data: {
      title: 'Detalle de rol',
      permission: 'read_role',
    },
  },
  {
    path: ':id',
    redirectTo: 'read/:id',
    pathMatch: 'full',
  },
];
