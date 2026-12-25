import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, EventEmitter, Input, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Equipment } from '../../../models/equipment';
import { EquipmentService } from '../../../services/equipment.service';
import { ToastService } from '../../../services/toast.service';
import { DeleteConfirmationModalComponent } from '../../../shared/components/delete-confirmation-modal/delete-confirmation-modal.component';

@Component({
  selector: 'app-equipment-delete',
  templateUrl: './equipment-delete.component.html',
  imports: [DeleteConfirmationModalComponent],
})
export class EquipmentDeleteComponent {
  @Input() equipment: Equipment | null = null;

  @Output() readonly deletingChange = new EventEmitter<boolean>();
  @Output() readonly deleted = new EventEmitter<void>();
  @Output() readonly cancelled = new EventEmitter<void>();

  isDeleting = false;
  readonly confirmationMessage = 'No se borrará permanentemente: quedará oculto del listado, pero sus datos se conservarán.';
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private readonly equipmentService: EquipmentService,
    private readonly toastService: ToastService,
  ) {}

  deleteEquipment(): void {
    const equipment = this.equipment;
    if (!equipment || this.isDeleting) {
      return;
    }

    this.isDeleting = true;
    this.deletingChange.emit(true);
    this.equipmentService.delete(equipment.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.toastService.show(response.message ?? `Equipo "${equipment.asset_tag}" eliminado.`, 'success');
          this.isDeleting = false;
          this.deletingChange.emit(false);
          this.deleted.emit();
        },
        error: (error: unknown) => {
          this.toastService.show(this.getErrorMessage(error), 'error');
          this.isDeleting = false;
          this.deletingChange.emit(false);
        },
      });
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.message ?? 'No se pudo eliminar el equipo.';
    }
    return 'Ocurrió un error inesperado al eliminar el equipo.';
  }
}
