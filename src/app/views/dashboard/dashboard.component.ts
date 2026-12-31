import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChartData, ChartOptions } from 'chart.js';
import { ChartjsComponent } from '@coreui/angular-chartjs';
import { IconDirective } from '@coreui/icons-angular';
import { RouterLink } from '@angular/router';

import {
  DashboardMonthlyActivity,
  DashboardSummaryData,
} from '../../models/inventory-dashboard';
import { InventoryDashboardService } from '../../services/inventory-dashboard.service';
import { ErrorAlertComponent } from '../../shared/components/error-alert/error-alert.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';

type ActivityRange = 6 | 12;
type EquipmentStatusKey = 'available' | 'assigned' | 'in_maintenance' | 'retired' | 'lost';

interface EquipmentStatusRow {
  key: EquipmentStatusKey;
  label: string;
  count: number;
  percentage: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  imports: [
    ChartjsComponent,
    DatePipe,
    DecimalPipe,
    ErrorAlertComponent,
    IconDirective,
    LoadingSpinnerComponent,
    RouterLink,
  ],
})
export class DashboardComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);
  private readonly dashboardService = inject(InventoryDashboardService);

  dashboardData: DashboardSummaryData | null = null;
  activityMonths: ActivityRange = 12;
  activityChartData: ChartData<'line'> = { labels: [], datasets: [] };
  readonly activityChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: { position: 'bottom' },
    },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, ticks: { precision: 0 } },
    },
  };
  isLoading = true;
  errorMessage = '';
  lastRefreshedAt: Date | null = null;

  ngOnInit(): void {
    this.loadSummary();
  }

  loadSummary(months: ActivityRange = this.activityMonths): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.dashboardService.summary(months)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.dashboardData = response.data;
          this.activityMonths = months;
          this.activityChartData = this.buildActivityChart(response.data.monthly_activity);
          this.lastRefreshedAt = new Date();
          this.isLoading = false;
          this.changeDetectorRef.markForCheck();
        },
        error: (error: unknown) => {
          this.errorMessage = this.getErrorMessage(error);
          this.isLoading = false;
          this.changeDetectorRef.markForCheck();
        },
      });
  }

  setActivityRange(months: ActivityRange): void {
    if (months !== this.activityMonths && !this.isLoading) {
      this.loadSummary(months);
    }
  }

  get recentActivityTotals(): { assignments: number; returns: number; equipmentRegistered: number } {
    return (this.dashboardData?.monthly_activity ?? []).reduce(
      (totals, month) => ({
        assignments: totals.assignments + month.assignments,
        returns: totals.returns + month.returns,
        equipmentRegistered: totals.equipmentRegistered + month.equipment_registered,
      }),
      { assignments: 0, returns: 0, equipmentRegistered: 0 },
    );
  }

  get availablePercentage(): number {
    const summary = this.dashboardData?.summary;
    if (!summary || summary.equipment_total === 0) {
      return 0;
    }

    return Math.round((summary.equipment_available / summary.equipment_total) * 100);
  }

  get hasAvailabilityAlert(): boolean {
    return this.availablePercentage < 20;
  }

  get equipmentStatusRows(): EquipmentStatusRow[] {
    const summary = this.dashboardData?.summary;
    if (!summary) {
      return [];
    }

    const statuses: Array<{ key: EquipmentStatusKey; label: string; count: number }> = [
      { key: 'available', label: 'Disponible', count: summary.equipment_available },
      { key: 'assigned', label: 'Asignado', count: summary.equipment_assigned },
      { key: 'in_maintenance', label: 'En mantenimiento', count: summary.equipment_in_maintenance },
      { key: 'retired', label: 'Dado de baja', count: summary.equipment_retired },
      { key: 'lost', label: 'Perdido', count: summary.equipment_lost },
    ];

    return statuses.map((status) => ({
      ...status,
      percentage: summary.equipment_total > 0
        ? Math.round((status.count / summary.equipment_total) * 100)
        : 0,
    }));
  }

  private buildActivityChart(activity: DashboardMonthlyActivity[]): ChartData<'line'> {
    return {
      labels: activity.map((month) => this.formatMonth(month.month)),
      datasets: [
        {
          label: 'Entregas',
          data: activity.map((month) => month.assignments),
          borderColor: '#321fdb',
          backgroundColor: 'rgba(50, 31, 219, 0.12)',
          tension: 0.35,
        },
        {
          label: 'Devoluciones',
          data: activity.map((month) => month.returns),
          borderColor: '#2eb85c',
          backgroundColor: 'rgba(46, 184, 92, 0.12)',
          tension: 0.35,
        },
        {
          label: 'Equipos incorporados',
          data: activity.map((month) => month.equipment_registered),
          borderColor: '#39f',
          backgroundColor: 'rgba(51, 153, 255, 0.12)',
          tension: 0.35,
        },
      ],
    };
  }

  private formatMonth(value: string): string {
    const [year, month] = value.split('-').map(Number);
    return new Intl.DateTimeFormat('es-PE', { month: 'short' })
      .format(new Date(year, month - 1, 1));
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse && typeof error.error?.message === 'string') {
      return error.error.message;
    }

    return 'No fue posible cargar el resumen del inventario.';
  }
}
