import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { Router, RouterLink } from '@angular/router';
import { EquipmentCategory } from '../../../models/equipment-category';
import {
  EquipmentCreateRequest,
  EquipmentLifecycleState,
  EquipmentPhysicalCondition,
} from '../../../models/equipment';
import { EquipmentService } from '../../../services/equipment.service';
import { ToastService } from '../../../services/toast.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

@Component({
  selector: 'app-equipment-create',
  templateUrl: './equipment-create.component.html',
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
export class EquipmentCreateComponent implements OnInit {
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

  categories: EquipmentCategory[] = [];
  isLoadingCategories = true;
  isSubmitting = false;
  errorMessage = '';
  submitted = false;

  constructor(
    private readonly equipmentService: EquipmentService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly router: Router,
    private readonly toastService: ToastService,
  ) {}

  ngOnInit(): void {
    this.equipmentService.categories().subscribe({
      next: (response) => {
        this.categories = response.data;
        this.isLoadingCategories = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudieron cargar las categorías de equipos.',
          'Ocurrió un error inesperado al cargar las categorías.',
        );
        this.isLoadingCategories = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  create(): void {
    this.submitted = true;
    this.equipmentForm.markAllAsTouched();

    if (this.equipmentForm.invalid || this.isSubmitting || this.categories.length === 0) {
      return;
    }

    const formValue = this.equipmentForm.getRawValue();
    if (formValue.category_id === null) {
      return;
    }

    const request: EquipmentCreateRequest = {
      asset_tag: formValue.asset_tag.trim(),
      category_id: formValue.category_id,
      serial_number: this.nullIfBlank(formValue.serial_number),
      brand: this.nullIfBlank(formValue.brand),
      model: this.nullIfBlank(formValue.model),
      purchase_date: formValue.purchase_date || null,
      purchase_cost: formValue.purchase_cost,
      warranty_until: formValue.warranty_until || null,
      lifecycle_state: formValue.lifecycle_state,
      physical_condition: formValue.physical_condition,
      notes: this.nullIfBlank(formValue.notes),
    };

    this.isSubmitting = true;
    this.equipmentService.create(request).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.toastService.show(response.message ?? 'Equipo creado.', 'success');
        this.changeDetectorRef.markForCheck();
        void this.router.navigate(['/equipment/list']);
      },
      error: (error: unknown) => {
        this.isSubmitting = false;
        this.toastService.show(
          getHttpErrorMessage(
            error,
            'No se pudo crear el equipo.',
            'Ocurrió un error inesperado al crear el equipo.',
          ),
          'error',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  clearForm(): void {
    this.equipmentForm.reset({
      asset_tag: '',
      category_id: null,
      serial_number: '',
      brand: '',
      model: '',
      purchase_date: '',
      purchase_cost: null,
      warranty_until: '',
      lifecycle_state: 'available',
      physical_condition: 'good',
      notes: '',
    });
    this.submitted = false;
  }

  private nullIfBlank(value: string | null): string | null {
    const trimmed = value?.trim() ?? '';
    return trimmed === '' ? null : trimmed;
  }
}
