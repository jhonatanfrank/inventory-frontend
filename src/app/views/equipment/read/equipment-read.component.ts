import { AsyncPipe, DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import {
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Equipment, EquipmentLifecycleState, EquipmentPhysicalCondition } from '../../../models/equipment';
import { EquipmentService } from '../../../services/equipment.service';
import { ErrorAlertComponent } from '../../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { AuthService } from '../../authentication/login/service/auth.service';

@Component({
  selector: 'app-equipment-read',
  templateUrl: './equipment-read.component.html',
  imports: [
    AsyncPipe,
    AccordionButtonDirective,
    AccordionComponent,
    AccordionItemComponent,
    DecimalPipe,
    DatePipe,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    RouterLink,
    TemplateIdDirective,
  ],
})
export class EquipmentReadComponent implements OnInit {
  equipment: Equipment | null = null;
  isLoading = true;
  errorMessage = '';
  private readonly authService = inject(AuthService);
  readonly canUpdateEquipment$ = this.authService.permissions$.pipe(
    map((permissions) => permissions.includes('update_equipment')),
  );
  readonly lifecycleLabels: Record<EquipmentLifecycleState, string> = {
    available: 'Disponible',
    in_maintenance: 'En mantenimiento',
    retired: 'Dado de baja',
    lost: 'Perdido',
  };
  readonly conditionLabels: Record<EquipmentPhysicalCondition, string> = {
    new: 'Nuevo',
    good: 'Bueno',
    fair: 'Regular',
    poor: 'Malo',
    damaged: 'Dañado',
  };

  constructor(
    private readonly equipmentService: EquipmentService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    const equipmentId = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isSafeInteger(equipmentId) || equipmentId < 1) {
      this.errorMessage = 'El identificador del equipo no es válido.';
      this.isLoading = false;
      return;
    }

    this.equipmentService.read(equipmentId).subscribe({
      next: (response) => {
        this.equipment = response.data;
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error: unknown) => {
        this.errorMessage = error instanceof HttpErrorResponse
          ? error.error?.message ?? 'No se pudo cargar el equipo.'
          : 'Ocurrió un error inesperado al cargar el equipo.';
        this.isLoading = false;
        this.changeDetectorRef.markForCheck();
      },
    });
  }
}
