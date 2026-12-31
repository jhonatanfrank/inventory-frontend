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
      import('./list/equipment-category-list.component').then(
        (module) => module.EquipmentCategoryListComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Categorías de equipos',
      permission: 'list_equipment_category',
    },
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./create/equipment-category-create.component').then(
        (module) => module.EquipmentCategoryCreateComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Crear categoría',
      permission: 'create_equipment_category',
    },
  },
  {
    path: 'update/:id',
    loadComponent: () =>
      import('./update/equipment-category-update.component').then(
        (module) => module.EquipmentCategoryUpdateComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Editar categoría',
      permission: 'update_equipment_category',
    },
  },
  {
    path: 'read/:id',
    loadComponent: () =>
      import('./read/equipment-category-read.component').then(
        (module) => module.EquipmentCategoryReadComponent,
      ),
    canActivate: [permissionGuard],
    data: {
      title: 'Detalle de categoría',
      permission: 'read_equipment_category',
    },
  },
  {
    path: ':id',
    redirectTo: 'read/:id',
    pathMatch: 'full',
  },
];
