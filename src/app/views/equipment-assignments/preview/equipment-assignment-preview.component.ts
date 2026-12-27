import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EquipmentAssignment, EquipmentAssignmentDocumentType } from '../../../models/equipment-assignment';
import { EquipmentAssignmentService } from '../../../services/equipment-assignment.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

@Component({
  selector: 'app-equipment-assignment-preview',
  templateUrl: './equipment-assignment-preview.component.html',
  styleUrl: './equipment-assignment-preview.component.scss',
  imports: [DatePipe, ErrorAlertComponent, LoadingSpinnerComponent, RouterLink],
})
export class EquipmentAssignmentPreviewComponent implements OnInit {
  assignment: EquipmentAssignment | null = null;
  documentType: EquipmentAssignmentDocumentType = 'delivery';
  isLoading = true;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly assignmentService: EquipmentAssignmentService,
    private readonly changeDetectorRef: ChangeDetectorRef,
  ) {}

  get isDelivery(): boolean {
    return this.documentType === 'delivery';
  }

  get documentCode(): string {
    if (!this.assignment) {
      return '';
    }

    return `ACTA-${this.isDelivery ? 'ENT' : 'DEV'}-${String(this.assignment.id).padStart(6, '0')}`;
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const type = this.route.snapshot.paramMap.get('type');
    if (!Number.isSafeInteger(id) || id < 1 || (type !== 'delivery' && type !== 'return')) {
      this.isLoading = false;
      this.errorMessage = 'La asignación o el tipo de acta no son válidos.';
      return;
    }

    this.documentType = type;
    this.assignmentService.read(id).subscribe({
      next: (response) => {
        this.assignment = response.data;
        if (this.documentType === 'return' && !this.assignment.returned_at) {
          this.errorMessage = 'Registra la devolución antes de previsualizar su acta.';
          this.assignment = null;
        }
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.isLoading = false;
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo cargar la información del acta.',
          'Ocurrió un error inesperado al cargar el acta.',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  equipmentDescription(assignment: EquipmentAssignment): string {
    return [assignment.equipment?.brand, assignment.equipment?.model]
      .filter((value) => !!value)
      .join(' ') || assignment.equipment?.category?.name || 'Sin descripción';
  }

  print(): void {
    window.print();
  }
}
