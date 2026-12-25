import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, EventEmitter, Input, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EquipmentCategory } from '../../../models/equipment-category';
import { EquipmentCategoryService } from '../../../services/equipment-category.service';
import { ToastService } from '../../../services/toast.service';
import { DeleteConfirmationModalComponent } from '../../../shared/components/delete-confirmation-modal/delete-confirmation-modal.component';

@Component({
  selector: 'app-equipment-category-delete',
  templateUrl: './equipment-category-delete.component.html',
  imports: [DeleteConfirmationModalComponent],
})
export class EquipmentCategoryDeleteComponent {
  @Input() category: EquipmentCategory | null = null;

  @Output() readonly deletingChange = new EventEmitter<boolean>();
  @Output() readonly deleted = new EventEmitter<void>();
  @Output() readonly cancelled = new EventEmitter<void>();

  isDeletingCategory = false;
  readonly confirmationMessage = 'No se eliminará permanentemente: quedará oculta, pero sus datos se conservarán.';
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private readonly categoryService: EquipmentCategoryService,
    private readonly toastService: ToastService,
  ) { }

  deleteCategory(): void {
    const category = this.category;
    if (!category || this.isDeletingCategory) {
      return;
    }

    this.isDeletingCategory = true;
    this.deletingChange.emit(true);
    this.categoryService.delete(category.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.toastService.show(response.message ?? `Categoría "${category.name}" eliminada.`, 'success');
          this.isDeletingCategory = false;
          this.deletingChange.emit(false);
          this.deleted.emit();
        },
        error: (error: unknown) => {
          this.toastService.show(this.getErrorMessage(error), 'error');
          this.isDeletingCategory = false;
          this.deletingChange.emit(false);
        },
      });
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.message ?? 'No se pudo eliminar la categoría.';
    }
    return 'Ocurrió un error inesperado al eliminar la categoría.';
  }
}
