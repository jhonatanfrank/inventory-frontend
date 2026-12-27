import { PaginatedData } from './pagination';

export interface EquipmentCategory {
  id: number;
  code: string;
  name: string;
  active: boolean;
  equipment_count?: number;
  created_at: string;
  updated_at: string;
}

export interface EquipmentCategoryCreateRequest {
  name: string;
  active?: boolean;
}

export interface EquipmentCategoryUpdateRequest {
  name?: string;
  active?: boolean;
}

export interface EquipmentCategoryListResponse {
  success: boolean;
  message: string;
  data: PaginatedData<EquipmentCategory>;
}

export interface EquipmentCategoryResponse {
  success: boolean;
  message: string;
  data: EquipmentCategory;
}
