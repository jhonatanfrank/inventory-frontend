import { INavData } from '@coreui/angular';

export interface CustomNavData extends INavData {
  permission?: string;
  children?: CustomNavData[];
}

export const navItems: CustomNavData[] = [

  {
    name: 'Dashboard',
    title: true,
    permission: 'dashboard',
  },
  {
    name: 'Dashboard',
    url: '/dashboard',
    iconComponent: { name: 'cil-speedometer' },
    permission: 'dashboard',
  },
  {
    name: 'Categorías de equipos',
    iconComponent: { name: 'cil-layers' },
    children: [
      {
        name: 'Lista',
        url: '/equipment-categories/list',
        iconComponent: { name: 'cil-list' },
        permission: 'list_equipment_category',
      },
      {
        name: 'Crear',
        url: '/equipment-categories/create',
        iconComponent: { name: 'cil-tags' },
        permission: 'create_equipment_category',
      },
    ],
  },
  {
    name: 'Equipos',
    iconComponent: { name: 'cil-layers' },
    children: [
      {
        name: 'Lista',
        url: '/equipment/list',
        iconComponent: { name: 'cil-list' },
        permission: 'list_equipment',
      },
      {
        name: 'Crear',
        url: '/equipment/create',
        iconComponent: { name: 'cil-tags' },
        permission: 'create_equipment',
      },
    ],
  },
  {
    name: 'Empleados',
    iconComponent: { name: 'cil-user' },
    children: [
      {
        name: 'Lista',
        url: '/employees/list',
        iconComponent: { name: 'cil-list' },
        permission: 'list_employee',
      },
      {
        name: 'Crear',
        url: '/employees/create',
        iconComponent: { name: 'cil-tags' },
        permission: 'create_employee',
      },
    ],
  },
  {
    name: 'Asignación de equipos',
    iconComponent: { name: 'cil-tags' },
    children: [
      {
        name: 'Lista',
        url: '/equipment-assignments/list',
        iconComponent: { name: 'cil-list' },
        permission: 'list_equipment_assignment',
      },
      {
        name: 'Crear',
        url: '/equipment-assignments/create',
        iconComponent: { name: 'cil-tags' },
        permission: 'create_equipment_assignment',
      },
    ],
  },
];
