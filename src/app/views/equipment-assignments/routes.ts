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
      import('./list/equipment-assignment-list.component').then(
        (module) => module.EquipmentAssignmentListComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Asignaciones de equipos',
      permission: 'list_equipment_assignment',
    },
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./create/equipment-assignment-create.component').then(
        (module) => module.EquipmentAssignmentCreateComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Crear asignación',
      permission: 'create_equipment_assignment',
    },
  },
  {
    path: 'preview/:id/:type',
    loadComponent: () =>
      import('./preview/equipment-assignment-preview.component').then(
        (module) => module.EquipmentAssignmentPreviewComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Previsualizar acta',
      permission: 'read_equipment_assignment',
    },
  },
  {
    path: 'read/:id',
    loadComponent: () =>
      import('./read/equipment-assignment-read.component').then(
        (module) => module.EquipmentAssignmentReadComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Ver asignación y actas',
      permission: 'read_equipment_assignment',
    },
  },
  {
    path: 'update/:id',
    loadComponent: () =>
      import('./update/equipment-assignment-update.component').then(
        (module) => module.EquipmentAssignmentUpdateComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Actualizar asignación',
      permission: 'update_equipment_assignment',
    },
  },
  {
    path: 'return/:id',
    loadComponent: () =>
      import('./return/equipment-assignment-return.component').then(
        (module) => module.EquipmentAssignmentReturnComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Registrar devolución',
      permission: 'return_equipment_assignment',
    },
  },
];
