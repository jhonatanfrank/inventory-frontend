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
import { EquipmentCategoryService } from '../../../services/equipment-category.service';
import { ToastService } from '../../../services/toast.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';
import { EquipmentCategory } from '../../../models/equipment-category';

@Component({
  selector: 'app-equipment-category-update',
  templateUrl: './equipment-category-update.component.html',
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
export class EquipmentCategoryUpdateComponent implements OnInit {
  readonly categoryForm = new FormGroup({
    code: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9_-]+$/),
        Validators.maxLength(100),
      ],
    }),
    name: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/\S/),
        Validators.maxLength(255),
      ],
    }),
    active: new FormControl<boolean | null>(null, Validators.required),
  });

  category: EquipmentCategory | null = null;
  categoryId: number | null = null;
  isLoading = true;
  isSubmitting = false;
  errorMessage = '';
  submitted = false;

  constructor(
    private readonly categoryService: EquipmentCategoryService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly toastService: ToastService,
  ) { }

  ngOnInit(): void {
    const categoryId = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isSafeInteger(categoryId) || categoryId < 1) {
      this.errorMessage = 'El identificador de la categoría no es válido.';
      this.isLoading = false;
      return;
    }

    this.categoryId = categoryId;
    this.categoryService.read(categoryId).subscribe({
      next: (response) => {
        this.category = response.data;
        this.categoryForm.setValue({
          code: response.data.code,
          name: response.data.name,
          active: response.data.active,
        });
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo cargar la categoría.',
          'Ocurrió un error inesperado al cargar la categoría.',
        );
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  update(): void {
    this.submitted = true;
    this.categoryForm.markAllAsTouched();

    if (this.categoryForm.invalid || this.isSubmitting || this.categoryId === null) {
      return;
    }

    const { code, name, active } = this.categoryForm.getRawValue();
    if (active === null) {
      return;
    }

    this.isSubmitting = true;
    this.categoryService.update(this.categoryId, {
      code: code.trim(),
      name: name.trim(),
      active,
    }).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.toastService.show(response.message ?? 'Categoría actualizada.', 'success');
        this.changeDetectorRef.markForCheck();
        void this.router.navigate(
          ['/equipment-categories/list'],
          { queryParamsHandling: 'preserve' },
        );
      },
      error: (error: unknown) => {
        this.isSubmitting = false;
        this.toastService.show(
          getHttpErrorMessage(
            error,
            'No se pudo actualizar la categoría.',
            'Ocurrió un error inesperado al actualizar la categoría.',
          ),
          'error',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }
}
