import { Employee } from './employees';
import { Equipment } from './equipment';
import { PaginatedData } from './pagination';

export type EquipmentAssignmentDocumentType = 'delivery' | 'return';

export interface EquipmentAssignmentDocument {
  id: number;
  type: EquipmentAssignmentDocumentType;
  original_name: string;
  is_current: boolean;
  created_at: string;
}

export interface EquipmentAssignment {
  id: number;
  equipment_id: number;
  employee_id: number;
  assigned_by: number | null;
  assigned_at: string;
  returned_at: string | null;
  observation_handover: string | null;
  observation_return: string | null;
  equipment: Equipment | null;
  employee: Employee;
  assigning_user: { id: number; name: string; email: string } | null;
  documents: EquipmentAssignmentDocument[];
}

export interface EquipmentAssignmentRequest {
  equipment_ids: number[];
  assigned_at: string;
  equipment_observations: Array<{
    equipment_id: number;
    observation_handover: string | null;
  }>;
}

export interface EquipmentAssignmentUpdateRequest {
  assigned_at: string;
  employee_id: number;
  equipment_id: number;
  observation_handover: string | null;
}

export interface EquipmentAssignmentReturnRequest {
  returned_at: string;
  observation_return: string | null;
}

export interface EquipmentAssignmentListResponse {
  success: boolean;
  message: string;
  data: PaginatedData<EquipmentAssignment>;
}

export interface AvailableEquipmentListResponse {
  success: boolean;
  message: string;
  data: PaginatedData<Equipment>;
}

export interface EquipmentAssignmentsResponse {
  success: boolean;
  message: string;
  data: EquipmentAssignment[];
}

export interface EquipmentAssignmentResponse {
  success: boolean;
  message: string;
  data: EquipmentAssignment;
}
