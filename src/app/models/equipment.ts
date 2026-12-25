import { EquipmentCategory } from './equipment-category';
import { PaginatedData } from './pagination';

export type EquipmentLifecycleState =
  | 'available'
  | 'in_maintenance'
  | 'retired'
  | 'lost';

export type EquipmentPhysicalCondition =
  | 'new'
  | 'good'
  | 'fair'
  | 'poor'
  | 'damaged';

export interface Equipment {
  id: number;
  asset_tag: string;
  category_id: number;
  serial_number: string | null;
  brand: string | null;
  model: string | null;
  purchase_date: string | null;
  purchase_cost: string | null;
  warranty_until: string | null;
  lifecycle_state: EquipmentLifecycleState;
  physical_condition: EquipmentPhysicalCondition;
  notes: string | null;
  category?: EquipmentCategory;
  created_at: string;
  updated_at: string;
}

export interface EquipmentCreateRequest {
  asset_tag: string;
  category_id: number;
  serial_number?: string | null;
  brand?: string | null;
  model?: string | null;
  purchase_date?: string | null;
  purchase_cost?: number | null;
  warranty_until?: string | null;
  lifecycle_state?: EquipmentLifecycleState;
  physical_condition?: EquipmentPhysicalCondition;
  notes?: string | null;
}

export type EquipmentUpdateRequest = Partial<EquipmentCreateRequest>;

export interface EquipmentListResponse {
  success: boolean;
  data: PaginatedData<Equipment>;
}

export interface EquipmentResponse {
  success: boolean;
  message?: string;
  data: Equipment;
}
