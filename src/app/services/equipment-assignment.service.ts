import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { URL_SERVICIOS } from '../config/config';
import {
  AvailableEquipmentListResponse,
  EquipmentAssignmentListResponse,
  EquipmentAssignmentDocument,
  EquipmentAssignmentDocumentType,
  EquipmentAssignmentRequest,
  EquipmentAssignmentReturnRequest,
  EquipmentAssignmentResponse,
  EquipmentAssignmentUpdateRequest,
  EquipmentAssignmentsResponse,
} from '../models/equipment-assignment';

@Injectable({
  providedIn: 'root',
})
export class EquipmentAssignmentService {
  private readonly apiUrl = `${URL_SERVICIOS}/equipment-assignments`;
  private readonly employeesUrl = `${URL_SERVICIOS}/employees`;

  constructor(private readonly http: HttpClient) {}

  list(page = 1): Observable<EquipmentAssignmentListResponse> {
    return this.http.get<EquipmentAssignmentListResponse>(
      `${this.apiUrl}?page=${page}`,
      { headers: this.getHeaders() },
    );
  }

  read(assignmentId: number): Observable<EquipmentAssignmentResponse> {
    return this.http.get<EquipmentAssignmentResponse>(
      `${this.apiUrl}/${assignmentId}`,
      { headers: this.getHeaders() },
    );
  }

  update(
    assignmentId: number,
    data: EquipmentAssignmentUpdateRequest,
  ): Observable<EquipmentAssignmentResponse> {
    return this.http.patch<EquipmentAssignmentResponse>(
      `${this.apiUrl}/${assignmentId}`,
      data,
      { headers: this.getHeaders() },
    );
  }

  available(page = 1): Observable<AvailableEquipmentListResponse> {
    return this.http.get<AvailableEquipmentListResponse>(
      `${this.apiUrl}/available?page=${page}`,
      { headers: this.getHeaders() },
    );
  }

  listForEmployee(employeeId: number, page = 1): Observable<EquipmentAssignmentListResponse> {
    return this.http.get<EquipmentAssignmentListResponse>(
      `${this.employeesUrl}/${employeeId}/equipment-assignments?page=${page}`,
      { headers: this.getHeaders() },
    );
  }

  createForEmployee(
    employeeId: number,
    data: EquipmentAssignmentRequest,
  ): Observable<EquipmentAssignmentsResponse> {
    return this.http.post<EquipmentAssignmentsResponse>(
      `${this.employeesUrl}/${employeeId}/equipment-assignments`,
      data,
      { headers: this.getHeaders() },
    );
  }

  returnEquipment(
    assignmentId: number,
    data: EquipmentAssignmentReturnRequest,
  ): Observable<EquipmentAssignmentResponse> {
    return this.http.patch<EquipmentAssignmentResponse>(
      `${this.apiUrl}/${assignmentId}/return`,
      data,
      { headers: this.getHeaders() },
    );
  }

  uploadDocument(
    assignmentId: number,
    type: EquipmentAssignmentDocumentType,
    file: File,
  ): Observable<{ success: boolean; message: string; data: EquipmentAssignmentDocument }> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<{ success: boolean; message: string; data: EquipmentAssignmentDocument }>(
      `${this.apiUrl}/${assignmentId}/documents/${type}`,
      formData,
      { headers: this.getHeaders() },
    );
  }

  document(
    assignmentId: number,
    type: EquipmentAssignmentDocumentType,
  ): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${assignmentId}/documents/${type}`, {
      headers: this.getHeaders(),
      responseType: 'blob',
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
