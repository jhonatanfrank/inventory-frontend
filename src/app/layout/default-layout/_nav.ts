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
];
