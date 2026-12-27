import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { URL_SERVICIOS } from '../config/config';
import {
  EmployeeListResponse,
  EmployeeRequest,
  EmployeeResponse,
  EmployeeUpdateRequest,
} from '../models/employees';

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  private readonly employeesUrl = `${URL_SERVICIOS}/employees`;

  constructor(private readonly http: HttpClient) {}

  list(page = 1): Observable<EmployeeListResponse> {
    return this.http.get<EmployeeListResponse>(`${this.employeesUrl}?page=${page}`, {
      headers: this.getHeaders(),
    });
  }

  read(id: number): Observable<EmployeeResponse> {
    return this.http.get<EmployeeResponse>(`${this.employeesUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  create(data: EmployeeRequest): Observable<EmployeeResponse> {
    return this.http.post<EmployeeResponse>(this.employeesUrl, data, {
      headers: this.getHeaders(),
    });
  }

  update(id: number, data: EmployeeUpdateRequest): Observable<EmployeeResponse> {
    return this.http.patch<EmployeeResponse>(`${this.employeesUrl}/${id}`, data, {
      headers: this.getHeaders(),
    });
  }

  deactivate(id: number): Observable<EmployeeResponse> {
    return this.http.delete<EmployeeResponse>(`${this.employeesUrl}/${id}`, {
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
