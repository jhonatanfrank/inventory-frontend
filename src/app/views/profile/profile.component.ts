import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  CalloutComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IconDirective } from '@coreui/icons-angular';

import { AuthUser, UpdateProfileRequest } from '../../models/auth';
import { AuthService } from '../authentication/login/service/auth.service';
import { ToastService } from '../../services/toast.service';
import { ErrorAlertComponent } from '../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../shared/utils/http-error-message';

const passwordFieldsValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const password = control.get('password')?.value as string;
  const confirmation = control.get('password_confirmation')?.value as string;
  return password && confirmation && password !== confirmation
    ? { passwordMismatch: true }
    : null;
};

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  imports: [
    AccordionButtonDirective,
    AccordionComponent,
    AccordionItemComponent,
    CalloutComponent,
    DatePipe,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    ReactiveFormsModule,
    RouterLink,
    TemplateIdDirective,
  ],
})
export class ProfileComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);

  readonly profileForm = new FormGroup({
    password: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(255),
        Validators.pattern(/[A-Z]/),
        Validators.pattern(/[0-9]/),
        Validators.pattern(/[^A-Za-z0-9]/),
      ],
    }),
    password_confirmation: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  }, { validators: passwordFieldsValidator });

  profile: AuthUser | null = null;
  updatedAt: string | null = null;
  isLoading = true;
  isSubmitting = false;
  errorMessage = '';

  get passwordRequirements(): Array<{ label: string; met: boolean }> {
    const password = this.profileForm.controls.password.value;
    return [
      { label: 'Al menos 8 caracteres', met: password.length >= 8 },
      { label: 'Una letra mayúscula (A-Z)', met: /[A-Z]/.test(password) },
      { label: 'Un número (0-9)', met: /[0-9]/.test(password) },
      { label: 'Un símbolo (por ejemplo: !@#$%)', met: /[^A-Za-z0-9]/.test(password) },
    ];
  }

  ngOnInit(): void {
    this.authService.getUser()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (user) => {
          this.profile = user;
          this.updatedAt = user.updated_at;
          this.isLoading = false;
          this.changeDetectorRef.markForCheck();
        },
        error: (error: unknown) => {
          this.errorMessage = this.getErrorMessage(error, 'No se pudo cargar tu perfil.');
          this.isLoading = false;
          this.changeDetectorRef.markForCheck();
        },
      });
  }

  save(): void {
    this.profileForm.markAllAsTouched();
    if (this.profileForm.invalid || this.isSubmitting || !this.profile) {
      return;
    }

    const formValue = this.profileForm.getRawValue();
    const request: UpdateProfileRequest = {
      password: formValue.password,
      password_confirmation: formValue.password_confirmation,
    };

    this.isSubmitting = true;
    this.errorMessage = '';
    this.authService.updateProfile(request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.profileForm.reset({
            password: '',
            password_confirmation: '',
          });
          this.updatedAt = response.data.user.updated_at;
          this.isSubmitting = false;
          this.toastService.show(response.message, 'success');
          this.changeDetectorRef.markForCheck();
        },
        error: (error: unknown) => {
          this.errorMessage = this.getErrorMessage(error, 'No se pudo actualizar tu perfil.');
          this.isSubmitting = false;
          this.changeDetectorRef.markForCheck();
        },
      });
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    return getHttpErrorMessage(
      error,
      fallback,
      'Ocurrió un error inesperado. Inténtalo nuevamente.',
    );
  }
}
