import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, EventEmitter, Input, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Role } from '../../../models/roles';
import { RoleService } from '../../../services/role.service';
import { ToastService } from '../../../services/toast.service';
import { DeleteConfirmationModalComponent } from '../../../shared/components/delete-confirmation-modal/delete-confirmation-modal.component';

@Component({
  selector: 'app-role-delete',
  templateUrl: './role-delete.component.html',
  imports: [DeleteConfirmationModalComponent],
})
export class RoleDeleteComponent {
  @Input() role: Role | null = null;

  @Output() readonly deletingChange = new EventEmitter<boolean>();
  @Output() readonly deleted = new EventEmitter<void>();
  @Output() readonly cancelled = new EventEmitter<void>();

  isDeletingRole = false;
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private readonly roleService: RoleService,
    private readonly toastService: ToastService,
  ) {}

  deleteRole(): void {
    const role = this.role;
    if (!role || this.isDeletingRole) {
      return;
    }

    this.isDeletingRole = true;
    this.deletingChange.emit(true);
    this.roleService.delete(role.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.toastService.show(response.message ?? `Rol "${role.name}" eliminado.`, 'success');
          this.isDeletingRole = false;
          this.deletingChange.emit(false);
          this.deleted.emit();
        },
        error: (error: unknown) => {
          const message = error instanceof HttpErrorResponse
            ? error.error?.message ?? 'No se pudo eliminar el rol.'
            : 'Ocurrió un error inesperado al eliminar el rol.';
          this.toastService.show(message, 'error');
          this.isDeletingRole = false;
          this.deletingChange.emit(false);
        },
      });
  }
}
