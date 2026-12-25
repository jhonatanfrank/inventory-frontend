import { AsyncPipe, DatePipe, Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IconDirective } from '@coreui/icons-angular';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { EquipmentCategory } from '../../../models/equipment-category';
import { PaginatedData } from '../../../models/pagination';
import { EquipmentCategoryService } from '../../../services/equipment-category.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { AuthService } from '../../authentication/login/service/auth.service';
import { EquipmentCategoryDeleteComponent } from '../delete/equipment-category-delete.component';

@Component({
  selector: 'app-equipment-category-list',
  templateUrl: './equipment-category-list.component.html',
  imports: [AsyncPipe, DatePipe, EquipmentCategoryDeleteComponent, ErrorAlertComponent, IconDirective, LoadingSpinnerComponent, RouterLink],
})
export class EquipmentCategoryListComponent implements OnInit {
  categories: EquipmentCategory[] = [];
  pagination: PaginatedData<EquipmentCategory> | null = null;
  categoryPendingDelete: EquipmentCategory | null = null;
  isLoading = true;
  isDeletingCategory = false;
  errorMessage = '';
  private readonly destroyRef = inject(DestroyRef);
  private readonly authService = inject(AuthService);
  readonly canReadCategories$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('read_equipment_category')),
  );
  readonly canDeleteCategories$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('delete_equipment_category')),
  );
  readonly canUpdateCategories$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('update_equipment_category')),
  );

  constructor(
    private readonly categoryService: EquipmentCategoryService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly location: Location,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) { }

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
          this.loadCategories(1);
          return;
        }

        this.loadCategories(requestedPage);
      });
  }

  loadCategories(page = 1): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.categoryService.list(page).subscribe({
      next: (response) => {
        this.categories = response.data.data;
        this.pagination = response.data;
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = this.getErrorMessage(error);
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  goToPage(page: number): void {
    if (!this.pagination || page < 1 || page > this.pagination.last_page || page === this.pagination.current_page || this.isLoading) {
      return;
    }
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page },
      queryParamsHandling: 'merge',
    });
  }

  openDeleteModal(category: EquipmentCategory): void {
    this.categoryPendingDelete = category;
  }

  closeDeleteModal(): void {
    if (!this.isDeletingCategory) {
      this.categoryPendingDelete = null;
    }
  }

  handleCategoryDeleted(): void {
    const currentPage = this.pagination?.current_page ?? 1;
    this.categoryPendingDelete = null;
    this.isDeletingCategory = false;

    if (this.categories.length === 1 && currentPage > 1) {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { page: currentPage - 1 },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    } else {
      this.loadCategories(currentPage);
    }
    this.changeDetectorRef.markForCheck();
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      return error.error?.message ?? 'No se pudieron cargar las categorías.';
    }
    return 'Ocurrió un error inesperado al cargar las categorías.';
  }
}
