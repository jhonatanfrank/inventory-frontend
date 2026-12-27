import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { Employee } from '../../../models/employees';
import { Equipment } from '../../../models/equipment';
import { EquipmentAssignment, EquipmentAssignmentUpdateRequest } from '../../../models/equipment-assignment';
import { PaginatedData } from '../../../models/pagination';
import { EmployeeService } from '../../../services/employee.service';
import { EquipmentAssignmentService } from '../../../services/equipment-assignment.service';
import { ToastService } from '../../../services/toast.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

@Component({
  selector: 'app-equipment-assignment-update',
  templateUrl: './equipment-assignment-update.component.html',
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
export class EquipmentAssignmentUpdateComponent implements OnInit {
  readonly assignmentForm = new FormGroup({
    assigned_at: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    employee_id: new FormControl<number | null>({ value: null, disabled: true }, Validators.required),
    equipment_id: new FormControl<number | null>({ value: null, disabled: true }, Validators.required),
    observation_handover: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(5000)],
    }),
  });

  assignment: EquipmentAssignment | null = null;
  isLoading = true;
  isLoadingEmployees = true;
  isLoadingEquipment = true;
  isSubmitting = false;
  employees: Employee[] = [];
  employeePagination: PaginatedData<Employee> | null = null;
  availableEquipment: Equipment[] = [];
  equipmentPagination: PaginatedData<Equipment> | null = null;
  employeeError = '';
  equipmentError = '';
  errorMessage = '';
  private assignmentId: number | null = null;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly employeeService: EmployeeService,
    private readonly assignmentService: EquipmentAssignmentService,
    private readonly toastService: ToastService,
    private readonly changeDetectorRef: ChangeDetectorRef,
  ) {}

  hasDeliveryDocument(): boolean {
    return this.assignment?.documents.some((document) => document.type === 'delivery') ?? false;
  }

  isCurrentEmployeeOnPage(): boolean {
    return this.assignment !== null
      && this.employees.some((employee) => employee.id === this.assignment?.employee_id);
  }

  get equipmentOptions(): Equipment[] {
    const currentEquipment = this.assignment?.equipment;
    return [
      ...(currentEquipment ? [currentEquipment] : []),
      ...this.availableEquipment.filter((equipment) => equipment.id !== currentEquipment?.id),
    ];
  }

  equipmentDescription(equipment: Equipment): string {
    return [equipment.brand, equipment.model].filter((value) => !!value).join(' ') || 'Sin descripción';
  }

  selectEquipment(equipmentId: number): void {
    this.assignmentForm.controls.equipment_id.setValue(equipmentId);
    this.assignmentForm.controls.equipment_id.markAsDirty();
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isSafeInteger(id) || id < 1) {
      this.isLoading = false;
      this.errorMessage = 'El identificador de la asignación no es válido.';
      return;
    }

    this.assignmentId = id;
    this.assignmentService.read(id).subscribe({
      next: (response) => {
        this.assignment = response.data;
        this.assignmentForm.setValue({
          assigned_at: this.toLocalDateTime(response.data.assigned_at),
          employee_id: response.data.employee_id,
          equipment_id: response.data.equipment_id,
          observation_handover: response.data.observation_handover ?? '',
        });
        this.isLoading = false;
        this.loadEmployees();
        this.loadAvailableEquipment();
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.isLoading = false;
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo cargar la asignación.',
          'Ocurrió un error inesperado al cargar la asignación.',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  loadEmployees(page = 1): void {
    this.isLoadingEmployees = true;
    this.employeeError = '';
    this.assignmentForm.controls.employee_id.disable();
    this.employeeService.list(page).subscribe({
      next: (response) => {
        this.employees = response.data.data;
        this.employeePagination = response.data;
        this.isLoadingEmployees = false;
        this.assignmentForm.controls.employee_id.enable();
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.employeeError = getHttpErrorMessage(
          error,
          'No se pudieron cargar los empleados.',
          'Ocurrió un error inesperado al cargar los empleados.',
        );
        this.isLoadingEmployees = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  loadAvailableEquipment(page = 1): void {
    this.isLoadingEquipment = true;
    this.equipmentError = '';
    this.assignmentForm.controls.equipment_id.disable();
    this.assignmentService.available(page).subscribe({
      next: (response) => {
        this.availableEquipment = response.data.data;
        this.equipmentPagination = response.data;
        this.isLoadingEquipment = false;
        this.assignmentForm.controls.equipment_id.enable();
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.equipmentError = getHttpErrorMessage(
          error,
          'No se pudieron cargar los equipos disponibles.',
          'Ocurrió un error inesperado al cargar los equipos.',
        );
        this.isLoadingEquipment = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  save(): void {
    this.assignmentForm.markAllAsTouched();
    if (
      this.assignmentForm.invalid
      || this.isSubmitting
      || this.isLoadingEmployees
      || this.isLoadingEquipment
      || this.employeeError
      || this.equipmentError
      || !this.assignment
      || this.assignmentId === null
    ) {
      return;
    }

    const values = this.assignmentForm.getRawValue();
    const assignedAt = new Date(values.assigned_at);
    if (Number.isNaN(assignedAt.getTime())) {
      this.errorMessage = 'Ingresa una fecha de entrega válida.';
      return;
    }
    if (values.employee_id === null || values.equipment_id === null) {
      return;
    }

    const request: EquipmentAssignmentUpdateRequest = {
      assigned_at: assignedAt.toISOString(),
      employee_id: values.employee_id,
      equipment_id: values.equipment_id,
      observation_handover: values.observation_handover.trim() || null,
    };

    this.isSubmitting = true;
    this.assignmentService.update(this.assignmentId, request).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.toastService.show(response.message, 'success');
        void this.router.navigate(['/equipment-assignments/read', this.assignmentId]);
      },
      error: (error: unknown) => {
        this.isSubmitting = false;
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo actualizar la asignación.',
          'Ocurrió un error inesperado al actualizar la asignación.',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  private toLocalDateTime(value: string): string {
    const date = new Date(value);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  }
}