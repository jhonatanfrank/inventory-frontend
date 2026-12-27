import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import {
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Employee } from '../../../models/employees';
import { EmployeeService } from '../../../services/employee.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

@Component({
  selector: 'app-employee-read',
  templateUrl: './employee-read.component.html',
  imports: [
    AccordionButtonDirective,
    AccordionComponent,
    AccordionItemComponent,
    DatePipe,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    RouterLink,
    TemplateIdDirective,
  ],
})
export class EmployeeReadComponent implements OnInit {
  employee: Employee | null = null;
  isLoading = true;
  errorMessage = '';

  constructor(
    private readonly employeeService: EmployeeService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    const employeeId = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isSafeInteger(employeeId) || employeeId < 1) {
      this.errorMessage = 'El identificador del empleado no es válido.';
      this.isLoading = false;
      return;
    }

    this.employeeService.read(employeeId).subscribe({
      next: (response) => {
        this.employee = response.data;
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
}
