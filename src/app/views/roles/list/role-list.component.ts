import { AsyncPipe, DatePipe, Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IconDirective } from '@coreui/icons-angular';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { combineLatest, map } from 'rxjs';
import { Role } from '../../../models/roles';
import { PaginatedData } from '../../../models/pagination';
import { RoleService } from '../../../services/role.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { AuthService } from '../../authentication/login/service/auth.service';
import { RoleDeleteComponent } from '../delete/role-delete.component';

@Component({
  selector: 'app-role-list',
  templateUrl: './role-list.component.html',
  imports: [
    AsyncPipe,
    DatePipe,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    RoleDeleteComponent,
    RouterLink,
  ],
})
export class RoleListComponent implements OnInit {
  roles: Role[] = [];
  pagination: PaginatedData<Role> | null = null;
  rolePendingDelete: Role | null = null;
  isLoading = true;
  isDeletingRole = false;
  errorMessage = '';

  private readonly destroyRef = inject(DestroyRef);
  private readonly authService = inject(AuthService);
  readonly canCreateRoles$ = combineLatest([
    this.authService.permissions$,
    this.authService.isSuperAdmin$,
  ]).pipe(
    map(([permissions, isSuperAdmin]) => isSuperAdmin || permissions.includes('create_role')),
  );
  readonly canReadRoles$ = combineLatest([
    this.authService.permissions$,
    this.authService.isSuperAdmin$,
  ]).pipe(
    map(([permissions, isSuperAdmin]) => isSuperAdmin || permissions.includes('read_role')),
  );
  readonly canUpdateRoles$ = combineLatest([
    this.authService.permissions$,
    this.authService.isSuperAdmin$,
  ]).pipe(
    map(([permissions, isSuperAdmin]) => isSuperAdmin || permissions.includes('update_role')),
  );
  readonly canDeleteRoles$ = combineLatest([
    this.authService.permissions$,
    this.authService.isSuperAdmin$,
  ]).pipe(
    map(([permissions, isSuperAdmin]) => isSuperAdmin || permissions.includes('delete_role')),
  );

  constructor(
    private readonly roleService: RoleService,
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
          this.loadRoles(1);
          return;
        }

        this.loadRoles(requestedPage);
      });
  }

  loadRoles(page = 1): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.roleService.list(page).subscribe({
      next: (response) => {
        this.roles = response.data.data;
        this.pagination = response.data;
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = error instanceof HttpErrorResponse
          ? error.error?.message ?? 'No se pudieron cargar los roles.'
          : 'Ocurrió un error inesperado al cargar los roles.';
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

  openDeleteModal(role: Role): void {
    this.rolePendingDelete = role;
  }

  closeDeleteModal(): void {
    if (!this.isDeletingRole) {
      this.rolePendingDelete = null;
    }
  }

  handleRoleDeleted(): void {
    const currentPage = this.pagination?.current_page ?? 1;
    this.rolePendingDelete = null;
    this.isDeletingRole = false;

    if (this.roles.length === 1 && currentPage > 1) {
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { page: currentPage - 1 },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    } else {
      this.loadRoles(currentPage);
    }
    this.changeDetectorRef.markForCheck();
  }
}
