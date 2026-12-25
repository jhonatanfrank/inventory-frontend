import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EquipmentCategory } from '../../../models/equipment-category';
import {
  Equipment,
  EquipmentLifecycleState,
  EquipmentPhysicalCondition,
  EquipmentUpdateRequest,
} from '../../../models/equipment';
import { EquipmentService } from '../../../services/equipment.service';
import { ToastService } from '../../../services/toast.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

@Component({
  selector: 'app-equipment-update',
  templateUrl: './equipment-update.component.html',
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
export class EquipmentUpdateComponent implements OnInit {
  readonly equipmentForm = new FormGroup({
    asset_tag: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)],
    }),
    category_id: new FormControl<number | null>(null, Validators.required),
    serial_number: new FormControl('', Validators.maxLength(255)),
    brand: new FormControl('', Validators.maxLength(255)),
    model: new FormControl('', Validators.maxLength(255)),
    purchase_date: new FormControl(''),
    purchase_cost: new FormControl<number | null>(null, Validators.min(0)),
    warranty_until: new FormControl(''),
    lifecycle_state: new FormControl<EquipmentLifecycleState>('available', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    physical_condition: new FormControl<EquipmentPhysicalCondition>('good', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    notes: new FormControl(''),
  });

  readonly lifecycleStates: { value: EquipmentLifecycleState; label: string }[] = [
    { value: 'available', label: 'Disponible' },
    { value: 'in_maintenance', label: 'En mantenimiento' },
    { value: 'retired', label: 'Dado de baja' },
    { value: 'lost', label: 'Perdido' },
  ];
  readonly physicalConditions: { value: EquipmentPhysicalCondition; label: string }[] = [
    { value: 'new', label: 'Nuevo' },
    { value: 'good', label: 'Bueno' },
    { value: 'fair', label: 'Regular' },
    { value: 'poor', label: 'Malo' },
    { value: 'damaged', label: 'Dañado' },
  ];

  equipment: Equipment | null = null;
  categories: EquipmentCategory[] = [];
  equipmentId: number | null = null;
  isLoading = true;
  isSubmitting = false;
  errorMessage = '';

  constructor(
    private readonly equipmentService: EquipmentService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly toastService: ToastService,
  ) {}

  ngOnInit(): void {
    const equipmentId = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isSafeInteger(equipmentId) || equipmentId < 1) {
      this.errorMessage = 'El identificador del equipo no es válido.';
      this.isLoading = false;
      return;
    }

    this.equipmentId = equipmentId;
    forkJoin({
      response: this.equipmentService.read(equipmentId),
      categories: this.equipmentService.categories(),
    }).subscribe({
      next: ({ response, categories }) => {
        this.equipment = response.data;
        this.categories = categories.data;
        const existingCategory = response.data.category;
        if (
          existingCategory
          && !this.categories.some((category) => category.id === existingCategory.id)
        ) {
          this.categories.push(existingCategory);
        }

        this.equipmentForm.setValue({
          asset_tag: response.data.asset_tag,
          category_id: response.data.category_id,
          serial_number: response.data.serial_number ?? '',
          brand: response.data.brand ?? '',
          model: response.data.model ?? '',
          purchase_date: response.data.purchase_date ?? '',
          purchase_cost: response.data.purchase_cost === null
            ? null
            : Number(response.data.purchase_cost),
          warranty_until: response.data.warranty_until ?? '',
          lifecycle_state: response.data.lifecycle_state,
          physical_condition: response.data.physical_condition,
          notes: response.data.notes ?? '',
        });
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo cargar el equipo y sus categorías.',
          'Ocurrió un error inesperado al cargar el equipo.',
        );
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  update(): void {
    this.equipmentForm.markAllAsTouched();

    if (this.equipmentForm.invalid || this.isSubmitting || this.equipmentId === null) {
      return;
    }

    const value = this.equipmentForm.getRawValue();
    if (value.category_id === null) {
      return;
    }

    const request: EquipmentUpdateRequest = {
      asset_tag: value.asset_tag.trim(),
      category_id: value.category_id,
      serial_number: this.nullIfBlank(value.serial_number),
      brand: this.nullIfBlank(value.brand),
      model: this.nullIfBlank(value.model),
      purchase_date: value.purchase_date || null,
      purchase_cost: value.purchase_cost,
      warranty_until: value.warranty_until || null,
      lifecycle_state: value.lifecycle_state,
      physical_condition: value.physical_condition,
      notes: this.nullIfBlank(value.notes),
    };

    this.isSubmitting = true;
    this.equipmentService.update(this.equipmentId, request).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.toastService.show(response.message ?? 'Equipo actualizado.', 'success');
        this.changeDetectorRef.markForCheck();
        void this.router.navigate(['/equipment/list'], { queryParamsHandling: 'preserve' });
      },
      error: (error: unknown) => {
        this.isSubmitting = false;
        this.toastService.show(
          getHttpErrorMessage(
            error,
            'No se pudo actualizar el equipo.',
            'Ocurrió un error inesperado al actualizar el equipo.',
          ),
          'error',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  private nullIfBlank(value: string | null): string | null {
    const trimmed = value?.trim() ?? '';
    return trimmed === '' ? null : trimmed;
  }
}
