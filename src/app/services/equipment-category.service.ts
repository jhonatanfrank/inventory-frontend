import { URL_SERVICIOS } from '../config/config';
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  EquipmentCategoryCreateRequest,
  EquipmentCategoryListResponse,
  EquipmentCategoryResponse,
  EquipmentCategoryUpdateRequest,
} from '../models/equipment-category';

@Injectable({
  providedIn: 'root',
})
export class EquipmentCategoryService {
  private apiUrl = `${URL_SERVICIOS}/equipment-categories`;

  constructor(private http: HttpClient) {}

  list(page: number = 1): Observable<EquipmentCategoryListResponse> {
    const headers = this.getHeaders();
    const url = `${this.apiUrl}?page=${page}`;
    return this.http.get<EquipmentCategoryListResponse>(url, { headers });
  }

  read(id: number): Observable<EquipmentCategoryResponse> {
    const headers = this.getHeaders();
    return this.http.get<EquipmentCategoryResponse>(`${this.apiUrl}/${id}`, { headers });
  }

  create(data: EquipmentCategoryCreateRequest): Observable<EquipmentCategoryResponse> {
    const headers = this.getHeaders();
    return this.http.post<EquipmentCategoryResponse>(this.apiUrl, data, { headers });
  }

  update(id: number, data: EquipmentCategoryUpdateRequest): Observable<EquipmentCategoryResponse> {
    const headers = this.getHeaders();
    return this.http.patch<EquipmentCategoryResponse>(`${this.apiUrl}/${id}`, data, { headers });
  }

  delete(id: number): Observable<EquipmentCategoryResponse> {
    const headers = this.getHeaders();
    return this.http.delete<EquipmentCategoryResponse>(`${this.apiUrl}/${id}`, { headers });
  }

  private getHeaders(): HttpHeaders {
    const authToken = localStorage.getItem('authToken');
    return new HttpHeaders({
      Authorization: `Bearer ${authToken}`,
      Accept: 'application/json',
    });
  }
}
