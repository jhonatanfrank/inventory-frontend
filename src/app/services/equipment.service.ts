import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { URL_SERVICIOS } from '../config/config';
import { EquipmentCategory } from '../models/equipment-category';
import {
  EquipmentCreateRequest,
  EquipmentListResponse,
  EquipmentResponse,
  EquipmentUpdateRequest,
} from '../models/equipment';

@Injectable({
  providedIn: 'root',
})
export class EquipmentService {
  private readonly apiUrl = `${URL_SERVICIOS}/equipment`;

  constructor(private readonly http: HttpClient) {}

  list(page = 1): Observable<EquipmentListResponse> {
    return this.http.get<EquipmentListResponse>(`${this.apiUrl}?page=${page}`, {
      headers: this.getHeaders(),
    });
  }

  categories(): Observable<{ success: boolean; message: string; data: EquipmentCategory[] }> {
    return this.http.get<{ success: boolean; message: string; data: EquipmentCategory[] }>(
      `${this.apiUrl}/categories`,
      { headers: this.getHeaders() },
    );
  }

  read(id: number): Observable<EquipmentResponse> {
    return this.http.get<EquipmentResponse>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  create(data: EquipmentCreateRequest): Observable<EquipmentResponse> {
    return this.http.post<EquipmentResponse>(this.apiUrl, data, {
      headers: this.getHeaders(),
    });
  }

  update(id: number, data: EquipmentUpdateRequest): Observable<EquipmentResponse> {
    return this.http.patch<EquipmentResponse>(`${this.apiUrl}/${id}`, data, {
      headers: this.getHeaders(),
    });
  }

  delete(id: number): Observable<EquipmentResponse> {
    return this.http.delete<EquipmentResponse>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  private getHeaders(): HttpHeaders {
    const authToken = localStorage.getItem('authToken');
    return new HttpHeaders({
      Authorization: `Bearer ${authToken}`,
      Accept: 'application/json',
    });
  }
}
