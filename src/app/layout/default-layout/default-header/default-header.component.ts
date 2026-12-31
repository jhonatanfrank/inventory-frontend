/**
 * AppDefaultHeader Component
 *
 * Main application header with navigation, theme switcher, and user menu.
 * Features include:
 * - Sidebar toggle button
 * - Search button with keyboard shortcut and recent searches modal
 * - Primary navigation links
 * - Notification and action icons
 * - Theme switcher (light/dark/auto)
 * - User dropdown menu
 * - Breadcrumb navigation
 * - Sticky positioning with scroll shadow effect
 *
 * @component
 */

import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import {
  AvatarComponent,
  BadgeComponent,
  BreadcrumbRouterComponent,
  ColorModeService,
  ContainerComponent,
  DropdownComponent,
  DropdownDividerDirective,
  DropdownHeaderDirective,
  DropdownItemDirective,
  DropdownMenuDirective,
  DropdownToggleDirective,
  FormControlDirective,
  HeaderComponent,
  HeaderNavComponent,
  HeaderTogglerDirective,
  ListGroupDirective,
  ListGroupItemDirective,
  ModalBodyComponent,
  ModalComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
  SidebarToggleDirective
} from '@coreui/angular';

import { IconDirective } from '@coreui/icons-angular';
import { AuthService } from '../../../views/authentication/login/service/auth.service';
import { ToastService } from '../../../services/toast.service';

interface SearchResult {
  label: string;
  description: string;
  url: string;
}


@Component({
  selector: 'app-default-header',
  templateUrl: './default-header.component.html',
  imports: [
    AvatarComponent,
    BadgeComponent,
    BreadcrumbRouterComponent,
    ContainerComponent,
    DropdownComponent,
    DropdownDividerDirective,
    DropdownHeaderDirective,
    DropdownItemDirective,
    DropdownMenuDirective,
    DropdownToggleDirective,
    FormControlDirective,
    HeaderNavComponent,
    HeaderTogglerDirective,
    IconDirective,
    ListGroupDirective,
    ListGroupItemDirective,
    ModalBodyComponent,
    ModalComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    NgTemplateOutlet,
    RouterLink,
    SidebarToggleDirective
  ]
})
export class DefaultHeaderComponent extends HeaderComponent {
  logout(): void {
    this.authService.logout().subscribe({
      next: response => {
        if (response?.message) {
          this.toastService.show(response.message, 'success');
        }
      },
      error: error => this.toastService.show(
        error?.error?.message || error?.error?.error || 'No se pudo confirmar el cierre de sesión.',
        'error'
      )
    });
  }

  readonly #colorModeService = inject(ColorModeService);
  readonly colorMode = this.#colorModeService.colorMode;

  readonly colorModes = [
    { name: 'light', text: 'Light', icon: 'cilSun' },
    { name: 'dark', text: 'Dark', icon: 'cilMoon' },
    { name: 'auto', text: 'Auto', icon: 'cilContrast' }
  ];

  readonly icons = computed(() => {
    const currentMode = this.colorMode();
    return this.colorModes.find(mode => mode.name === currentMode)?.icon ?? 'cilSun';
  });

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {
    super();
  }

  readonly sidebarId = input('sidebar1');
  readonly userName = input('');
  readonly userInitials = computed(() => {
    const nameParts = this.userName().trim().split(/\s+/).filter(Boolean);
    if (nameParts.length === 0) {
      return 'U';
    }

    if (nameParts.length === 1) {
      return nameParts[0].slice(0, 2).toLocaleUpperCase('es-PE');
    }

    return `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toLocaleUpperCase('es-PE');
  });

  readonly searchVisible = signal(false);
  readonly searchQuery = signal('');

  private readonly searchableItems: SearchResult[] = [
    { label: 'Dashboard', description: 'Resumen del inventario', url: '/dashboard' },
    { label: 'Mi perfil', description: 'Datos y contraseña', url: '/profile' },
    { label: 'Lista de equipos', description: 'Consultar inventario', url: '/equipment/list' },
    { label: 'Crear equipo', description: 'Registrar un nuevo equipo', url: '/equipment/create' },
    { label: 'Lista de categorías', description: 'Administrar categorías', url: '/equipment-categories/list' },
    { label: 'Crear categoría', description: 'Registrar una categoría', url: '/equipment-categories/create' },
    { label: 'Lista de empleados', description: 'Consultar empleados', url: '/employees/list' },
    { label: 'Crear empleado', description: 'Registrar un empleado', url: '/employees/create' },
    { label: 'Lista de asignaciones', description: 'Consultar entregas de equipos', url: '/equipment-assignments/list' },
    { label: 'Crear asignación', description: 'Asignar equipo a un empleado', url: '/equipment-assignments/create' },
    { label: 'Lista de roles', description: 'Consultar roles y permisos', url: '/roles/list' },
    { label: 'Crear rol', description: 'Registrar un rol', url: '/roles/create' },
  ];

  readonly searchResults = computed(() => {
    const query = this.normalize(this.searchQuery());
    if (!query) {
      return this.searchableItems.slice(0, 6);
    }

    return this.searchableItems
      .filter((item) => this.normalize(`${item.label} ${item.description}`).includes(query))
      .slice(0, 8);
  });

  setSearchQuery(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  openSearchResult(url: string): void {
    this.searchVisible.set(false);
    this.searchQuery.set('');
    this.router.navigateByUrl(url);
  }

  private normalize(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

}
