import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { URL_SERVICIOS } from '../config/config';
import { DashboardSummaryResponse } from '../models/inventory-dashboard';

@Injectable({
  providedIn: 'root',
})
export class InventoryDashboardService {
  private readonly apiUrl = `${URL_SERVICIOS}/dashboard/summary`;

  constructor(private readonly http: HttpClient) {}

  summary(months: 6 | 12): Observable<DashboardSummaryResponse> {
    return this.http.get<DashboardSummaryResponse>(`${this.apiUrl}?months=${months}`, {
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
