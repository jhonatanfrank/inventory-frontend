import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
import { EquipmentAssignmentReturnRequest, EquipmentAssignment } from '../../../models/equipment-assignment';
import { EquipmentAssignmentService } from '../../../services/equipment-assignment.service';
import { ToastService } from '../../../services/toast.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { getHttpErrorMessage } from '../../../shared/utils/http-error-message';

@Component({
  selector: 'app-equipment-assignment-return',
  templateUrl: './equipment-assignment-return.component.html',
  imports: [
    AccordionButtonDirective,
    AccordionComponent,
    AccordionItemComponent,
    DatePipe,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    ReactiveFormsModule,
    RouterLink,
    TabDirective,
    TabPanelComponent,
    TabsComponent,
    TabsContentComponent,
    TabsListComponent,
    TemplateIdDirective,
  ],
})
export class EquipmentAssignmentReturnComponent implements OnInit {
  readonly returnForm = new FormGroup({
    returned_at: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    observation_return: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(5000)],
    }),
  });

  assignment: EquipmentAssignment | null = null;
  assignmentId: number | null = null;
  isLoading = true;
  isSubmitting = false;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly assignmentService: EquipmentAssignmentService,
    private readonly toastService: ToastService,
    private readonly changeDetectorRef: ChangeDetectorRef,
  ) {}

  equipmentDescription(): string {
    const equipment = this.assignment?.equipment;
    return [equipment?.brand, equipment?.model].filter((value) => !!value).join(' ')
      || equipment?.category?.name
      || 'Sin descripción';
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isSafeInteger(id) || id < 1) {
      this.isLoading = false;
      this.errorMessage = 'El identificador de la asignación no es válido.';
      return;
    }

    this.assignmentId = id;
    this.assignmentService.read(id).subscribe({
      next: (response) => {
        this.assignment = response.data;
        this.returnForm.controls.returned_at.setValue(this.localDateTimeNow());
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

  registerReturn(): void {
    this.returnForm.markAllAsTouched();
    if (this.returnForm.invalid || this.isSubmitting || !this.assignment || this.assignmentId === null) {
      return;
    }

    const values = this.returnForm.getRawValue();
    const returnedAt = new Date(values.returned_at);
    if (Number.isNaN(returnedAt.getTime())) {
      this.errorMessage = 'Ingresa una fecha y hora de devolución válidas.';
      return;
    }

    if (returnedAt.getTime() < new Date(this.assignment.assigned_at).getTime()) {
      this.errorMessage = 'La fecha de devolución no puede ser anterior a la fecha de entrega.';
      return;
    }

    const request: EquipmentAssignmentReturnRequest = {
      returned_at: returnedAt.toISOString(),
      observation_return: values.observation_return.trim() || null,
    };

    this.isSubmitting = true;
    this.errorMessage = '';
    this.assignmentService.returnEquipment(this.assignmentId, request).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.toastService.show(response.message, 'success');
        void this.router.navigate(['/equipment-assignments/read', this.assignmentId]);
      },
      error: (error: unknown) => {
        this.isSubmitting = false;
        this.errorMessage = getHttpErrorMessage(
          error,
          'No se pudo registrar la devolución.',
          'Ocurrió un error inesperado al registrar la devolución.',
        );
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  private localDateTimeNow(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }
}
