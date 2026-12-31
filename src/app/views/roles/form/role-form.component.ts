import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PermissionGroup } from '../../../models/permissions';
import { Role, RoleCreateUpdate } from '../../../models/roles';
import { RoleService } from '../../../services/role.service';
import { ToastService } from '../../../services/toast.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';
import { IconDirective } from '@coreui/icons-angular';

@Component({
  selector: 'app-role-form',
  templateUrl: './role-form.component.html',
  imports: [
    AccordionButtonDirective,
    AccordionComponent,
    AccordionItemComponent,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    ReactiveFormsModule,
    RouterLink,
    TemplateIdDirective,
  ],
})
export class RoleFormComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly roleService = inject(RoleService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  readonly roleForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)],
    }),
  });

  isEditing = false;
  isLoading = true;
  isSubmitting = false;
  errorMessage = '';
  role: Role | null = null;
  permissionGroups: PermissionGroup[] = [];
  private selectedPermissions = new Set<string>();

  get selectedPermissionCount(): number {
    return this.selectedPermissions.size;
  }

  ngOnInit(): void {
    this.isEditing = this.route.snapshot.paramMap.has('id');
    const roleId = Number(this.route.snapshot.paramMap.get('id'));

    if (this.isEditing && (!Number.isSafeInteger(roleId) || roleId < 1)) {
      this.errorMessage = 'El identificador del rol no es válido.';
      this.isLoading = false;
      return;
    }

    if (this.isEditing) {
      forkJoin({
        permissions: this.roleService.permissions(),
        role: this.roleService.read(roleId),
      })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: ({ permissions, role }) => {
            this.permissionGroups = permissions.data;
            this.role = role.data;
            this.roleForm.controls.name.setValue(role.data.name);
            this.selectedPermissions = new Set(
              role.data.permissions.flatMap((group) =>
                group.permissions.map((permission) => permission.name),
              ),
            );
            this.isLoading = false;
            this.changeDetectorRef.markForCheck();
          },
          error: (error: unknown) => this.handleLoadError(error),
        });
      return;
    }

    this.roleService.permissions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.permissionGroups = response.data;
          this.isLoading = false;
          this.changeDetectorRef.markForCheck();
        },
        error: (error: unknown) => this.handleLoadError(error),
      });
  }

  isPermissionSelected(permissionName: string): boolean {
    return this.selectedPermissions.has(permissionName);
  }

  isModuleSelected(group: PermissionGroup): boolean {
    return group.permissions.length > 0
      && group.permissions.every((permission) => this.isPermissionSelected(permission.name));
  }

  togglePermission(permissionName: string, selected: boolean): void {
    if (selected) {
      this.selectedPermissions.add(permissionName);
    } else {
      this.selectedPermissions.delete(permissionName);
    }
  }

  toggleModule(group: PermissionGroup): void {
    const shouldSelect = !this.isModuleSelected(group);
    for (const permission of group.permissions) {
      this.togglePermission(permission.name, shouldSelect);
    }
  }

  save(): void {
    this.roleForm.markAllAsTouched();
    if (this.roleForm.invalid || this.isSubmitting) {
      return;
    }

    const request: RoleCreateUpdate = {
      name: this.roleForm.controls.name.value.trim(),
      permissions: [...this.selectedPermissions],
    };

    this.isSubmitting = true;
    this.errorMessage = '';
    const saveRequest = this.isEditing && this.role
      ? this.roleService.update(this.role.id, request)
      : this.roleService.create(request);

    saveRequest.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.toastService.show(response.message, 'success');
        this.changeDetectorRef.markForCheck();
        void this.router.navigate(['/roles/list']);
      },
      error: (error: unknown) => {
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo guardar el rol.',
          'Ocurrió un error inesperado al guardar el rol.',
        );
        this.isSubmitting = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  clearForm(): void {
    this.roleForm.reset({ name: '' });
    this.selectedPermissions.clear();
  }

  private handleLoadError(error: unknown): void {
    this.errorMessage = getHttpErrorMessage(
      error,
      'No se pudo cargar la información necesaria para el rol.',
      'Ocurrió un error inesperado al cargar el rol.',
    );
    this.isLoading = false;
    this.changeDetectorRef.markForCheck();
  }

  constructor(private readonly route: ActivatedRoute) {}
}
