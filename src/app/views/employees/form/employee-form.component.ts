import { DatePipe } from '@angular/common';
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
import { Employee, EmployeeRequest } from '../../../models/employees';
import { EmployeeService } from '../../../services/employee.service';
import { ToastService } from '../../../services/toast.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

@Component({
  selector: 'app-employee-form',
  templateUrl: './employee-form.component.html',
  imports: [
    AccordionButtonDirective,
    AccordionComponent,
    AccordionItemComponent,
    DatePipe,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    ReactiveFormsModule,
    RouterLink,
    TemplateIdDirective,
  ],
})
export class EmployeeFormComponent implements OnInit {
  readonly employeeForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)],
    }),
    email: new FormControl('', [Validators.email, Validators.maxLength(255)]),
    dni: new FormControl('', Validators.maxLength(20)),
  });

  employee: Employee | null = null;
  employeeId: number | null = null;
  isEditing = false;
  isFormReady = false;
  isLoading = false;
  isSubmitting = false;
  errorMessage = '';

  constructor(
    private readonly employeeService: EmployeeService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly toastService: ToastService,
  ) {}

  ngOnInit(): void {
    const idParameter = this.route.snapshot.paramMap.get('id');
    if (idParameter === null) {
      this.isFormReady = true;
      return;
    }

    this.isEditing = true;
    const employeeId = Number(idParameter);
    if (!Number.isSafeInteger(employeeId) || employeeId < 1) {
      this.errorMessage = 'El identificador del empleado no es válido.';
      return;
    }

    this.employeeId = employeeId;
    this.isLoading = true;
    this.employeeService.read(employeeId).subscribe({
      next: (response) => {
        this.employee = response.data;
        this.employeeForm.setValue({
          name: response.data.name,
          email: response.data.email ?? '',
          dni: response.data.dni ?? '',
        });
        this.isFormReady = true;
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo cargar el empleado.',
          'Ocurrió un error inesperado al cargar el empleado.',
        );
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  save(): void {
    this.employeeForm.markAllAsTouched();

    if (
      this.employeeForm.invalid
      || this.isSubmitting
      || (this.isEditing && this.employeeId === null)
    ) {
      return;
    }

    const formValue = this.employeeForm.getRawValue();
    const request: EmployeeRequest = {
      name: formValue.name.trim(),
      email: this.nullIfBlank(formValue.email),
      dni: this.nullIfBlank(formValue.dni),
    };

    this.isSubmitting = true;
    const employeeId = this.employeeId;
    const saveRequest = employeeId === null
      ? this.employeeService.create(request)
      : this.employeeService.update(employeeId, request);

    saveRequest.subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.toastService.show(response.message, 'success');
        this.changeDetectorRef.markForCheck();
        void this.router.navigate(['/employees/list']);
      },
      error: (error: unknown) => {
        this.isSubmitting = false;
        this.toastService.show(
          getHttpErrorMessage(
            error,
            this.isEditing ? 'No se pudo guardar el empleado.' : 'No se pudo crear el empleado.',
            'Ocurrió un error inesperado al guardar el empleado.',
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
