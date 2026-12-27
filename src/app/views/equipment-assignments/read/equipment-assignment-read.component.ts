import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  TabDirective,
  TabPanelComponent,
  TabsComponent,
  TabsContentComponent,
  TabsListComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { take } from 'rxjs';
import {
  EquipmentAssignment,
  EquipmentAssignmentDocument,
  EquipmentAssignmentDocumentType,
} from '../../../models/equipment-assignment';
import { EquipmentAssignmentService } from '../../../services/equipment-assignment.service';
import { ToastService } from '../../../services/toast.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';
import { AuthService } from '../../authentication/login/service/auth.service';

@Component({
  selector: 'app-equipment-assignment-read',
  templateUrl: './equipment-assignment-read.component.html',
  imports: [
    AccordionButtonDirective,
    AccordionComponent,
    AccordionItemComponent,
    DatePipe,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    RouterLink,
    TabDirective,
    TabPanelComponent,
    TabsComponent,
    TabsContentComponent,
    TabsListComponent,
    TemplateIdDirective,
  ],
})
export class EquipmentAssignmentReadComponent implements OnInit {
  assignment: EquipmentAssignment | null = null;
  isLoading = true;
  isUploading = false;
  canManageDocuments = false;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly assignmentService: EquipmentAssignmentService,
    private readonly authService: AuthService,
    private readonly toastService: ToastService,
    private readonly changeDetectorRef: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.authService.permissions$.pipe(take(1)).subscribe((permissions) => {
      this.canManageDocuments = permissions.includes('manage_equipment_assignment_documents');
      this.changeDetectorRef.markForCheck();
    });
    this.loadAssignment();
  }

  documentFor(type: EquipmentAssignmentDocumentType): EquipmentAssignmentDocument | undefined {
    return this.assignment?.documents.find((document) => document.type === type);
  }

  equipmentDescription(assignment: EquipmentAssignment): string {
    return [assignment.equipment?.brand, assignment.equipment?.model]
      .filter((value) => !!value)
      .join(' ') || assignment.equipment?.category?.name || 'Sin descripción';
  }

  uploadDocument(type: EquipmentAssignmentDocumentType, event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    const file = target.files?.[0];
    target.value = '';
    if (!file || !this.assignment || this.isUploading) {
      return;
    }

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      this.errorMessage = 'Selecciona un archivo PDF.';
      return;
    }

    this.isUploading = true;
    this.errorMessage = '';
    this.assignmentService.uploadDocument(this.assignment.id, type, file).subscribe({
      next: (response) => {
        this.isUploading = false;
        this.toastService.show(response.message, 'success');
        this.loadAssignment();
      },
      error: (error: unknown) => {
        this.isUploading = false;
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo adjuntar el PDF firmado.',
          'Ocurrió un error inesperado al adjuntar el PDF.',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  openSignedDocument(type: EquipmentAssignmentDocumentType): void {
    if (!this.assignment) {
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      this.errorMessage = 'El navegador bloqueó la ventana del PDF. Permite ventanas emergentes e inténtalo nuevamente.';
      return;
    }

    this.errorMessage = '';
    this.assignmentService.document(this.assignment.id, type).subscribe({
      next: (file) => {
        if (printWindow.closed) {
          return;
        }

        const url = URL.createObjectURL(file);
        printWindow.location.href = url;
        const monitor = window.setInterval(() => {
          if (printWindow.closed) {
            window.clearInterval(monitor);
            URL.revokeObjectURL(url);
          }
        }, 2000);
      },
      error: (error: unknown) => {
        printWindow.close();
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo abrir el PDF firmado.',
          'Ocurrió un error inesperado al abrir el PDF.',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  downloadSignedDocument(type: EquipmentAssignmentDocumentType): void {
    const assignment = this.assignment;
    const document = this.documentFor(type);
    if (!assignment || !document) {
      return;
    }

    this.assignmentService.document(assignment.id, type).subscribe({
      next: (file) => {
        const url = URL.createObjectURL(file);
        const link = window.document.createElement('a');
        link.href = url;
        link.download = document.original_name;
        window.document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      },
      error: (error: unknown) => {
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo descargar el PDF firmado.',
          'Ocurrió un error inesperado al descargar el PDF.',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  private loadAssignment(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isSafeInteger(id) || id < 1) {
      this.isLoading = false;
      this.errorMessage = 'El identificador de la asignación no es válido.';
      return;
    }

    this.assignmentService.read(id).subscribe({
      next: (response) => {
        this.assignment = response.data;
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.isLoading = false;
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo cargar la asignación.',
          'Ocurrió un error inesperado al cargar la asignación.',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }
}