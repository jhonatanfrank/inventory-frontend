import { INavData } from '@coreui/angular';

export interface CustomNavData extends INavData {
  permission?: string;
  children?: CustomNavData[];
}

export const navItems: CustomNavData[] = [
  {
    name: 'Panel',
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
    name: 'Seguridad',
    title: true,
  },
  {
    name: 'Roles y permisos',
    iconComponent: { name: 'cil-lock-locked' },
    children: [
      {
        name: 'Lista',
        url: '/roles/list',
        iconComponent: { name: 'cil-list' },
        permission: 'list_role',
      },
      {
        name: 'Crear',
        url: '/roles/create',
        iconComponent: { name: 'cil-user-follow' },
        permission: 'create_role',
      },
    ],
  },
  {
    name: 'Inventario',
    title: true,
  },
  {
    name: 'Categorías de equipos',
    iconComponent: { name: 'cil-layers' },
    children: [
      { name: 'Lista', url: '/equipment-categories/list', iconComponent: { name: 'cil-list' }, permission: 'list_equipment_category' },
      { name: 'Crear', url: '/equipment-categories/create', iconComponent: { name: 'cil-tags' }, permission: 'create_equipment_category' },
    ],
  },
  {
    name: 'Equipos',
    iconComponent: { name: 'cil-basket' },
    children: [
      { name: 'Lista', url: '/equipment/list', iconComponent: { name: 'cil-list' }, permission: 'list_equipment' },
      { name: 'Crear', url: '/equipment/create', iconComponent: { name: 'cil-tags' }, permission: 'create_equipment' },
    ],
  },
  {
    name: 'Empleados',
    iconComponent: { name: 'cil-people' },
    children: [
      { name: 'Lista', url: '/employees/list', iconComponent: { name: 'cil-list' }, permission: 'list_employee' },
      { name: 'Crear', url: '/employees/create', iconComponent: { name: 'cil-tags' }, permission: 'create_employee' },
    ],
  },
  {
    name: 'Asignaciones',
    title: true,
  },
  {
    name: 'Asignación de equipos',
    iconComponent: { name: 'cil-spreadsheet' },
    children: [
      { name: 'Lista', url: '/equipment-assignments/list', iconComponent: { name: 'cil-list' }, permission: 'list_equipment_assignment' },
      { name: 'Crear', url: '/equipment-assignments/create', iconComponent: { name: 'cil-tags' }, permission: 'create_equipment_assignment' },
    ],
  },
];
