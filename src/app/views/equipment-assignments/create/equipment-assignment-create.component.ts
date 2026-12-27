import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { Router, RouterLink } from '@angular/router';
import { Employee } from '../../../models/employees';
import { Equipment } from '../../../models/equipment';
import { EquipmentAssignmentRequest } from '../../../models/equipment-assignment';
import { PaginatedData } from '../../../models/pagination';
import { EmployeeService } from '../../../services/employee.service';
import { EquipmentAssignmentService } from '../../../services/equipment-assignment.service';
import { ToastService } from '../../../services/toast.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';
import { AuthService } from '../../authentication/login/service/auth.service';

@Component({
  selector: 'app-equipment-assignment-create',
  templateUrl: './equipment-assignment-create.component.html',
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
export class EquipmentAssignmentCreateComponent implements OnInit {
  readonly assignmentForm = new FormGroup({
    employee_id: new FormControl<number | null>(null, Validators.required),
    assigned_at: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  employees: Employee[] = [];
  employeePagination: PaginatedData<Employee> | null = null;
  selectedEmployee: Employee | null = null;
  availableEquipment: Equipment[] = [];
  availablePagination: PaginatedData<Equipment> | null = null;
  readonly selectedEquipment = new Map<number, Equipment>();
  readonly equipmentObservations = new Map<number, string>();
  isLoadingEmployees = true;
  isLoadingAvailable = true;
  isSubmitting = false;
  employeeError = '';
  equipmentError = '';
  errorMessage = '';
  canListAssignments = false;
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private readonly authService: AuthService,
    private readonly employeeService: EmployeeService,
    private readonly assignmentService: EquipmentAssignmentService,
    private readonly toastService: ToastService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly router: Router,
  ) {}

  get selectedEquipmentItems(): Equipment[] {
    return [...this.selectedEquipment.values()];
  }

  ngOnInit(): void {
    this.assignmentForm.controls.assigned_at.setValue(this.localDateTimeNow());
    this.authService.permissions$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((permissions) => {
        this.canListAssignments = permissions.includes('list_equipment_assignment');
        this.changeDetectorRef.markForCheck();
      });
    this.loadEmployees();
    this.loadAvailableEquipment();
  }

  loadEmployees(page = 1): void {
    this.isLoadingEmployees = true;
    this.employeeError = '';
    this.employeeService.list(page).subscribe({
      next: (response) => {
        this.employees = response.data.data;
        this.employeePagination = response.data;
        this.selectedEmployee = this.employees.find(
          (employee) => employee.id === this.assignmentForm.controls.employee_id.value,
        ) ?? this.selectedEmployee;
        this.isLoadingEmployees = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.employeeError = getHttpErrorMessage(
          error,
          'No se pudieron cargar los empleados activos.',
          'Ocurrió un error inesperado al cargar los empleados.',
        );
        this.isLoadingEmployees = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  loadAvailableEquipment(page = 1): void {
    this.isLoadingAvailable = true;
    this.equipmentError = '';
    this.assignmentService.available(page).subscribe({
      next: (response) => {
        this.availableEquipment = response.data.data;
        this.availablePagination = response.data;
        this.isLoadingAvailable = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.equipmentError = getHttpErrorMessage(
          error,
          'No se pudieron cargar los equipos disponibles.',
          'Ocurrió un error inesperado al cargar los equipos.',
        );
        this.isLoadingAvailable = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  selectEmployee(): void {
    const employeeId = this.assignmentForm.controls.employee_id.value;
    const employee = this.employees.find((item) => item.id === employeeId)
      ?? (this.selectedEmployee?.id === employeeId ? this.selectedEmployee : null);

    this.selectedEmployee = employee;
  }

  isEmployeeOnCurrentPage(): boolean {
    return this.selectedEmployee !== null
      && this.employees.some((employee) => employee.id === this.selectedEmployee?.id);
  }

  equipmentDescription(equipment: Equipment): string {
    return [equipment.brand, equipment.model].filter((value) => !!value).join(' ') || 'Sin descripción';
  }

  toggleEquipment(equipment: Equipment): void {
    if (this.isEquipmentSelected(equipment.id)) {
      this.selectedEquipment.delete(equipment.id);
      this.equipmentObservations.delete(equipment.id);
      return;
    }

    this.selectedEquipment.set(equipment.id, equipment);
  }

  setEquipmentSelected(equipment: Equipment, event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    if (target.checked) {
      this.selectedEquipment.set(equipment.id, equipment);
    } else {
      this.selectedEquipment.delete(equipment.id);
      this.equipmentObservations.delete(equipment.id);
    }
  }

  isEquipmentSelected(equipmentId: number): boolean {
    return this.selectedEquipment.has(equipmentId);
  }

  setEquipmentObservation(equipmentId: number, event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLTextAreaElement)) {
      return;
    }

    if (target.value.trim()) {
      this.equipmentObservations.set(equipmentId, target.value);
    } else {
      this.equipmentObservations.delete(equipmentId);
    }
  }

  createAssignments(): void {
    this.assignmentForm.markAllAsTouched();
    if (
      this.assignmentForm.invalid
      || !this.selectedEmployee
      || this.selectedEquipment.size === 0
      || this.isSubmitting
    ) {
      return;
    }

    const formValue = this.assignmentForm.getRawValue();
    const assignedAt = new Date(formValue.assigned_at);
    if (Number.isNaN(assignedAt.getTime())) {
      this.errorMessage = 'Ingresa una fecha de entrega válida.';
      return;
    }

    const request: EquipmentAssignmentRequest = {
      equipment_ids: [...this.selectedEquipment.keys()],
      assigned_at: assignedAt.toISOString(),
      equipment_observations: this.selectedEquipmentItems.map((equipment) => ({
        equipment_id: equipment.id,
        observation_handover: this.equipmentObservations.get(equipment.id)?.trim() || null,
      })),
    };

    this.isSubmitting = true;
    this.errorMessage = '';
    this.assignmentService.createForEmployee(this.selectedEmployee.id, request).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.toastService.show(response.message, 'success');
        if (!this.canListAssignments) {
          this.assignmentForm.reset({
            employee_id: null,
            assigned_at: this.localDateTimeNow(),
          });
          this.selectedEmployee = null;
          this.selectedEquipment.clear();
          this.equipmentObservations.clear();
          this.loadAvailableEquipment(1);
          this.changeDetectorRef.markForCheck();
          return;
        }
        this.changeDetectorRef.markForCheck();
        void this.router.navigate(['/equipment-assignments/list']);
      },
      error: (error: unknown) => {
        this.isSubmitting = false;
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo registrar la asignación.',
          'Ocurrió un error inesperado al asignar los equipos.',
        );
        this.loadAvailableEquipment(1);
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  private localDateTimeNow(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }
}
