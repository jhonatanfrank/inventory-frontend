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
      import('./list/equipment-list.component').then(
        (module) => module.EquipmentListComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Equipos',
      permission: 'list_equipment',
    },
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./create/equipment-create.component').then(
        (module) => module.EquipmentCreateComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Crear equipo',
      permission: 'create_equipment',
    },
  },
  {
    path: 'update/:id',
    loadComponent: () =>
      import('./update/equipment-update.component').then(
        (module) => module.EquipmentUpdateComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Editar equipo',
      permission: 'update_equipment',
    },
  },
  {
    path: 'read/:id',
    loadComponent: () =>
      import('./read/equipment-read.component').then(
        (module) => module.EquipmentReadComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Detalle del equipo',
      permission: 'read_equipment',
    },
  },
  {
    path: ':id',
    redirectTo: 'read/:id',
    pathMatch: 'full',
  },
];
