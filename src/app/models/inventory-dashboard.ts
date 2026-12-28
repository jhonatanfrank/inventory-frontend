export interface DashboardSummaryResponse {
  success: boolean;
  message: string;
  data: DashboardSummaryData;
}

export interface DashboardSummaryData {
  summary: {
    equipment_total: number;
    equipment_available: number;
    equipment_assigned: number;
    equipment_in_maintenance: number;
    equipment_retired: number;
    equipment_lost: number;
    active_employees: number;
    active_categories: number;
    active_assignments: number;
  };
  monthly_activity: DashboardMonthlyActivity[];
  recent_assignments: DashboardRecentAssignment[];
  access: {
    view_employees: boolean;
    view_categories: boolean;
    view_assignments: boolean;
    create_assignments: boolean;
  };
}

export interface DashboardMonthlyActivity {
  month: string;
  assignments: number;
  returns: number;
  equipment_registered: number;
}

export interface DashboardRecentAssignment {
  id: number;
  assigned_at: string;
  returned_at: string | null;
  equipment: {
    asset_tag: string;
    description: string | null;
  } | null;
  employee: {
    name: string;
    employee_number: string | null;
  };
}
