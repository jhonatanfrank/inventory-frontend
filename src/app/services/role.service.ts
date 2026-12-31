import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { URL_SERVICIOS } from '../config/config';
import { PermissionsResponse } from '../models/permissions';
import {
  RoleCreateUpdate,
  RoleDeleteResponse,
  RoleResponse,
  RolesResponse,
} from '../models/roles';

@Injectable({
  providedIn: 'root',
})
export class RoleService {
  private readonly apiUrl = `${URL_SERVICIOS}/roles`;
  private readonly permissionsUrl = `${URL_SERVICIOS}/permissions`;

  constructor(private readonly http: HttpClient) {}

  list(page = 1): Observable<RolesResponse> {
    return this.http.get<RolesResponse>(`${this.apiUrl}?page=${page}`, {
      headers: this.getHeaders(),
    });
  }

  read(id: number): Observable<RoleResponse> {
    return this.http.get<RoleResponse>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  create(data: RoleCreateUpdate): Observable<RoleResponse> {
    return this.http.post<RoleResponse>(this.apiUrl, data, {
      headers: this.getHeaders(),
    });
  }

  update(id: number, data: RoleCreateUpdate): Observable<RoleResponse> {
    return this.http.patch<RoleResponse>(`${this.apiUrl}/${id}`, data, {
      headers: this.getHeaders(),
    });
  }

  delete(id: number): Observable<RoleDeleteResponse> {
    return this.http.delete<RoleDeleteResponse>(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders(),
    });
  }

  permissions(): Observable<PermissionsResponse> {
    return this.http.get<PermissionsResponse>(this.permissionsUrl, {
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
