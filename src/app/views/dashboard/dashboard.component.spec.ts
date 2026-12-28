import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
import { IconSetService } from '@coreui/icons-angular';
import { iconSubset } from '../../icons/icon-subset';
import { DashboardSummaryResponse } from '../../models/inventory-dashboard';
import { InventoryDashboardService } from '../../services/inventory-dashboard.service';
import { DashboardComponent } from './dashboard.component';

const dashboardResponse: DashboardSummaryResponse = {
  success: true,
  message: 'Resumen del inventario obtenido.',
  data: {
    summary: {
      equipment_total: 4,
      equipment_available: 1,
      equipment_assigned: 1,
      equipment_in_maintenance: 1,
      equipment_retired: 1,
      equipment_lost: 0,
      active_employees: 2,
      active_categories: 1,
      active_assignments: 1,
    },
    monthly_activity: [
      { month: '2026-01', assignments: 2, returns: 1, equipment_registered: 3 },
    ],
    recent_assignments: [],
    access: {
      view_employees: true,
      view_categories: true,
      view_assignments: true,
      create_assignments: true,
    },
  },
};

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let dashboardService: { summary: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    dashboardService = { summary: vi.fn().mockReturnValue(of(dashboardResponse)) };

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        IconSetService,
        provideRouter([]),
        { provide: InventoryDashboardService, useValue: dashboardService },
      ],
    }).compileComponents();

    TestBed.inject(IconSetService).icons = { ...iconSubset };
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads the inventory summary and calculates status percentages', () => {
    expect(component.dashboardData?.summary.equipment_total).toBe(4);
    expect(component.equipmentStatusRows).toEqual([
      { key: 'available', label: 'Disponible', count: 1, percentage: 25 },
      { key: 'assigned', label: 'Asignado', count: 1, percentage: 25 },
      { key: 'in_maintenance', label: 'En mantenimiento', count: 1, percentage: 25 },
      { key: 'retired', label: 'Dado de baja', count: 1, percentage: 25 },
      { key: 'lost', label: 'Perdido', count: 0, percentage: 0 },
    ]);
  });

  it('summarizes activity and requests a new range when selected', () => {
    expect(component.recentActivityTotals).toEqual({
      assignments: 2,
      returns: 1,
      equipmentRegistered: 3,
    });

    component.setActivityRange(6);

    expect(dashboardService.summary).toHaveBeenLastCalledWith(6);
    expect(component.activityMonths).toBe(6);
  });

  it('renders the summary when the HTTP response arrives asynchronously', async () => {
    const response = new Subject<DashboardSummaryResponse>();
    dashboardService.summary.mockReturnValueOnce(response.asObservable());

    const asyncFixture = TestBed.createComponent(DashboardComponent);
    asyncFixture.detectChanges();
    response.next(dashboardResponse);
    await asyncFixture.whenStable();

    expect(asyncFixture.nativeElement.textContent).toContain('4');
    expect(asyncFixture.nativeElement.textContent).toContain('Movimientos del inventario');
  });
});
