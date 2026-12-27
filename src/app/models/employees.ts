import { PaginatedData } from './pagination';

export interface Employee {
  id: number;
  user_id: number | null;
  employee_number: string | null;
  name: string;
  email: string | null;
  dni: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmployeeRequest {
  name: string;
  email?: string | null;
  dni?: string | null;
  user_id?: number | null;
  active?: boolean;
}

export type EmployeeUpdateRequest = Partial<EmployeeRequest>;

export interface EmployeeListResponse {
  success: boolean;
  message: string;
  data: PaginatedData<Employee>;
}

export interface EmployeeResponse {
  success: boolean;
  message: string;
  data: Employee;
}
