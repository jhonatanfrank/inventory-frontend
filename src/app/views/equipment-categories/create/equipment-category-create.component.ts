import { ChangeDetectorRef, Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { Router, RouterLink } from '@angular/router';
import { EquipmentCategoryService } from '../../../services/equipment-category.service';
import { ToastService } from '../../../services/toast.service';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

@Component({
  selector: 'app-equipment-category-create',
  templateUrl: './equipment-category-create.component.html',
  imports: [
    AccordionButtonDirective,
    AccordionComponent,
    AccordionItemComponent,
    IconDirective,
    ReactiveFormsModule,
    RouterLink,
    TemplateIdDirective,
  ],
})
export class EquipmentCategoryCreateComponent {
  readonly categoryForm = new FormGroup({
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

  submitted = false;
  isSubmitting = false;

  constructor(
    private readonly categoryService: EquipmentCategoryService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly router: Router,
    private readonly toastService: ToastService,
  ) {}

  create(): void {
    this.submitted = true;
    this.categoryForm.markAllAsTouched();

    if (this.categoryForm.invalid || this.isSubmitting) {
      return;
    }

    const { name, active } = this.categoryForm.getRawValue();

    if (active === null) {
      return;
    }

    this.isSubmitting = true;
    this.categoryService.create({
      name: name.trim(),
      active,
    }).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.toastService.show(response.message ?? 'Categoría creada.', 'success');
        this.changeDetectorRef.markForCheck();
        void this.router.navigate(['/equipment-categories/list']);
      },
      error: (error: unknown) => {
        this.isSubmitting = false;
        this.toastService.show(
          getHttpErrorMessage(
            error,
            'No se pudo crear la categoría.',
            'Ocurrió un error inesperado al crear la categoría.',
          ),
          'error',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  clearForm(): void {
    this.categoryForm.reset({
      name: '',
      active: null,
    });
    this.submitted = false;
  }

}
