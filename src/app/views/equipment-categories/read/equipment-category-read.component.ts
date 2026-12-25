import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import {
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EquipmentCategory } from '../../../models/equipment-category';
import { EquipmentCategoryService } from '../../../services/equipment-category.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-equipment-category-read',
  templateUrl: './equipment-category-read.component.html',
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
export class EquipmentCategoryReadComponent implements OnInit {
  category: EquipmentCategory | null = null;
  isLoading = true;
  errorMessage = '';

  constructor(
    private readonly categoryService: EquipmentCategoryService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    const categoryId = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isSafeInteger(categoryId) || categoryId < 1) {
      this.errorMessage = 'El identificador de la categoría no es válido.';
      this.isLoading = false;
      return;
    }

    this.categoryService.read(categoryId).subscribe({
      next: (response) => {
        this.category = response.data;
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = error instanceof HttpErrorResponse
          ? error.error?.message ?? 'No se pudo cargar la categoría.'
          : 'Ocurrió un error inesperado al cargar la categoría.';
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }
}
