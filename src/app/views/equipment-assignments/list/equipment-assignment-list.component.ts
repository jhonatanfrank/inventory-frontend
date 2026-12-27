import { AsyncPipe, DatePipe, Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IconDirective } from '@coreui/icons-angular';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { EquipmentAssignment } from '../../../models/equipment-assignment';
import { PaginatedData } from '../../../models/pagination';
import { EquipmentAssignmentService } from '../../../services/equipment-assignment.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';
import { AuthService } from '../../authentication/login/service/auth.service';

@Component({
  selector: 'app-equipment-assignment-list',
  templateUrl: './equipment-assignment-list.component.html',
  imports: [
    AsyncPipe,
    DatePipe,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    RouterLink,
  ],
})
export class EquipmentAssignmentListComponent implements OnInit {
  assignments: EquipmentAssignment[] = [];
  pagination: PaginatedData<EquipmentAssignment> | null = null;
  isLoading = true;
  errorMessage = '';
  private readonly destroyRef = inject(DestroyRef);
  private readonly authService = inject(AuthService);
  readonly canCreateAssignments$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('create_equipment_assignment')),
  );
  readonly canReadAssignments$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('read_equipment_assignment')),
  );
  readonly canUpdateAssignments$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('update_equipment_assignment')),
  );
  readonly canReturnAssignments$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('return_equipment_assignment')),
  );

  constructor(
    private readonly assignmentService: EquipmentAssignmentService,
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
          this.loadAssignments(1);
          return;
        }

        this.loadAssignments(requestedPage);
      });
  }

  loadAssignments(page = 1): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.assignmentService.list(page).subscribe({
      next: (response) => {
        this.assignments = response.data.data;
        this.pagination = response.data;
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = error instanceof HttpErrorResponse
          ? error.error?.message ?? 'No se pudieron cargar las asignaciones.'
          : 'Ocurrió un error inesperado al cargar las asignaciones.';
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

  equipmentDescription(assignment: EquipmentAssignment): string {
    const equipment = assignment.equipment;
    return equipment
      ? [equipment.brand, equipment.model].filter((value) => !!value).join(' ') || 'Sin descripción'
      : 'Equipo eliminado';
  }
}
