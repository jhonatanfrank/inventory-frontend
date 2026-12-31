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
      import('./list/employee-list.component').then(
        (module) => module.EmployeeListComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Empleados',
      permission: 'list_employee',
    },
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./form/employee-form.component').then(
        (module) => module.EmployeeFormComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Crear empleado',
      permission: 'create_employee',
    },
  },
  {
    path: 'update/:id',
    loadComponent: () =>
      import('./form/employee-form.component').then(
        (module) => module.EmployeeFormComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Editar empleado',
      permission: 'update_employee',
    },
  },
  {
    path: 'read/:id',
    loadComponent: () =>
      import('./read/employee-read.component').then(
        (module) => module.EmployeeReadComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Detalle del empleado',
      permission: 'read_employee',
    },
  },
  {
    path: ':id',
    redirectTo: 'read/:id',
    pathMatch: 'full',
  },
];
