import { AsyncPipe, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { IconDirective } from '@coreui/icons-angular';
import {
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Role } from '../../../models/roles';
import { RoleService } from '../../../services/role.service';
import { AuthService } from '../../authentication/login/service/auth.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

@Component({
  selector: 'app-role-read',
  templateUrl: './role-read.component.html',
  imports: [
    AccordionButtonDirective,
    AccordionComponent,
    AccordionItemComponent,
    AsyncPipe,
    DatePipe,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    RouterLink,
    TemplateIdDirective,
  ],
})
export class RoleReadComponent implements OnInit {
  private readonly authService = inject(AuthService);

  role: Role | null = null;
  isLoading = true;
  errorMessage = '';
  readonly canUpdateRole$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('update_role')),
  );

  constructor(
    private readonly roleService: RoleService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    const roleId = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isSafeInteger(roleId) || roleId < 1) {
      this.errorMessage = 'El identificador del rol no es válido.';
      this.isLoading = false;
      return;
    }

    this.roleService.read(roleId).subscribe({
      next: (response) => {
        this.role = response.data;
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo cargar el rol.',
          'Ocurrió un error inesperado al cargar el rol.',
        );
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }
}
