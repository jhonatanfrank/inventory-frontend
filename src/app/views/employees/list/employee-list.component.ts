import { AsyncPipe, DatePipe, Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IconDirective } from '@coreui/icons-angular';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Employee } from '../../../models/employees';
import { PaginatedData } from '../../../models/pagination';
import { EmployeeService } from '../../../services/employee.service';
import { ToastService } from '../../../services/toast.service';
import { DeleteConfirmationModalComponent } from '../../../shared/components/delete-confirmation-modal/delete-confirmation-modal.component';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { AuthService } from '../../authentication/login/service/auth.service';

@Component({
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
  imports: [
    AsyncPipe,
    DatePipe,
    DeleteConfirmationModalComponent,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    RouterLink,
  ],
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];
  pagination: PaginatedData<Employee> | null = null;
  employeePendingDeactivation: Employee | null = null;
  isLoading = true;
  isDeactivating = false;
  errorMessage = '';
  private readonly destroyRef = inject(DestroyRef);
  private readonly authService = inject(AuthService);
  readonly canReadEmployees$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('read_employee')),
  );
  readonly canCreateEmployees$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('create_employee')),
  );
  readonly canUpdateEmployees$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('update_employee')),
  );
  readonly canDeactivateEmployees$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('delete_employee')),
  );

  constructor(
    private readonly employeeService: EmployeeService,
    private readonly toastService: ToastService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly location: Location,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const pageParameter = params.get('page');
        const requestedPage = Number(pageParameter);

        if (
          pageParameter === null
          || !Number.isSafeInteger(requestedPage)
          || requestedPage < 1
        ) {
          const pageOneUrl = this.router.createUrlTree([], {
            relativeTo: this.route,
            queryParams: { page: 1 },
            queryParamsHandling: 'merge',
          });
          this.location.replaceState(this.router.serializeUrl(pageOneUrl));
          this.loadEmployees(1);
          return;
        }

        this.loadEmployees(requestedPage);
      });
  }

  loadEmployees(page = 1): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.employeeService.list(page).subscribe({
      next: (response) => {
        this.employees = response.data.data;
        this.pagination = response.data;
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = error instanceof HttpErrorResponse
          ? error.error?.message ?? 'No se pudieron cargar los empleados.'
          : 'Ocurrió un error inesperado al cargar los empleados.';
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  goToPage(page: number): void {
    if (
      !this.pagination
      || page < 1
      || page > this.pagination.last_page
      || page === this.pagination.current_page
      || this.isLoading
    ) {
      return;
    }

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page },
      queryParamsHandling: 'merge',
    });
  }

  openDeactivationModal(employee: Employee): void {
    this.employeePendingDeactivation = employee;
  }

  closeDeactivationModal(): void {
    if (!this.isDeactivating) {
      this.employeePendingDeactivation = null;
    }
  }

  deactivateEmployee(): void {
    const employee = this.employeePendingDeactivation;
    if (!employee || this.isDeactivating) {
      return;
    }

    this.isDeactivating = true;
    this.employeeService.deactivate(employee.id).subscribe({
      next: (response) => {
        const currentPage = this.pagination?.current_page ?? 1;
        this.toastService.show(response.message, 'success');
        this.employeePendingDeactivation = null;
        this.isDeactivating = false;

        if (this.employees.length === 1 && currentPage > 1) {
          void this.router.navigate([], {
            relativeTo: this.route,
            queryParams: { page: currentPage - 1 },
            queryParamsHandling: 'merge',
            replaceUrl: true,
          });
        } else {
          this.loadEmployees(currentPage);
        }
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.isDeactivating = false;
        this.toastService.show(
          error instanceof HttpErrorResponse
            ? error.error?.message ?? 'No se pudo desactivar al empleado.'
            : 'Ocurrió un error inesperado al desactivar al empleado.',
          'error',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }
}
