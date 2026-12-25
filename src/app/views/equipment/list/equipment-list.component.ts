import { AsyncPipe, DatePipe, Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IconDirective } from '@coreui/icons-angular';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Equipment, EquipmentLifecycleState, EquipmentPhysicalCondition } from '../../../models/equipment';
import { PaginatedData } from '../../../models/pagination';
import { EquipmentService } from '../../../services/equipment.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { AuthService } from '../../authentication/login/service/auth.service';
import { EquipmentDeleteComponent } from '../delete/equipment-delete.component';

@Component({
  selector: 'app-equipment-list',
  templateUrl: './equipment-list.component.html',
  imports: [
    AsyncPipe,
    DatePipe,
    EquipmentDeleteComponent,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    RouterLink,
  ],
})
export class EquipmentListComponent implements OnInit {
  equipment: Equipment[] = [];
  pagination: PaginatedData<Equipment> | null = null;
  equipmentPendingDelete: Equipment | null = null;
  isLoading = true;
  isDeletingEquipment = false;
  errorMessage = '';
  private readonly destroyRef = inject(DestroyRef);
  private readonly authService = inject(AuthService);
  readonly canReadEquipment$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('read_equipment')),
  );
  readonly canCreateEquipment$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('create_equipment')),
  );
  readonly canDeleteEquipment$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('delete_equipment')),
  );
  readonly canUpdateEquipment$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('update_equipment')),
  );
  readonly lifecycleLabels: Record<EquipmentLifecycleState, string> = {
    available: 'Disponible',
    in_maintenance: 'En mantenimiento',
    retired: 'Dado de baja',
    lost: 'Perdido',
  };
  readonly conditionLabels: Record<EquipmentPhysicalCondition, string> = {
    new: 'Nuevo',
    good: 'Bueno',
    fair: 'Regular',
    poor: 'Malo',
    damaged: 'Dañado',
  };

  constructor(
    private readonly equipmentService: EquipmentService,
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
          this.loadEquipment(1);
          return;
        }

        this.loadEquipment(requestedPage);
      });
  }

  loadEquipment(page = 1): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.equipmentService.list(page).subscribe({
      next: (response) => {
        this.equipment = response.data.data;
        this.pagination = response.data;
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = error instanceof HttpErrorResponse
          ? error.error?.message ?? 'No se pudieron cargar los equipos.'
          : 'Ocurrió un error inesperado al cargar los equipos.';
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

  openDeleteModal(item: Equipment): void {
    this.equipmentPendingDelete = item;
  }

  closeDeleteModal(): void {
    if (!this.isDeletingEquipment) {
      this.equipmentPendingDelete = null;
    }
  }

  handleEquipmentDeleted(): void {
    const currentPage = this.pagination?.current_page ?? 1;
    this.equipmentPendingDelete = null;
    this.isDeletingEquipment = false;

    if (this.equipment.length === 1 && currentPage > 1) {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { page: currentPage - 1 },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    } else {
      this.loadEquipment(currentPage);
    }
    this.changeDetectorRef.markForCheck();
  }
}
