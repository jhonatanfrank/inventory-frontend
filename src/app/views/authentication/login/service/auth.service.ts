import { URL_SERVICIOS } from './../../../../config/config';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, finalize, Observable, of, tap } from 'rxjs';
import {
  ApiMessageResponse,
  AuthUser,
  ProfileUpdateResponse,
  UpdateProfileRequest,
} from '../../../../models/auth';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private LOGIN_URL = `${URL_SERVICIOS}/auth/login`;
  private ME_URL = `${URL_SERVICIOS}/auth/me`;
  private LOGOUT_URL = `${URL_SERVICIOS}/auth/logout`;

  private tokenKey = 'authToken';
  private permissions: string[] = [];

  private permissionsSubject = new BehaviorSubject<string[]>([]);
  public permissions$ = this.permissionsSubject.asObservable();
  private superAdminSubject = new BehaviorSubject<boolean>(false);
  public isSuperAdmin$ = this.superAdminSubject.asObservable();

  constructor(private httpClient: HttpClient, private router: Router) { }

  login(email: string, password: string): Observable<any> {
    return this.httpClient.post<any>(this.LOGIN_URL, { email, password }).pipe(
      tap(response => {
        if (response.access_token) {
          this.setToken(response.access_token);
        }
      })
    );
  }

  logout(): Observable<ApiMessageResponse | null> {
    const token = this.getToken();
    const request: Observable<ApiMessageResponse | null> = token
      ? this.httpClient.post<ApiMessageResponse>(this.LOGOUT_URL, {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      : of(null);

    return request.pipe(
      finalize(() => {
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem('user_id');
        this.permissions = [];
        this.permissionsSubject.next([]);
        this.superAdminSubject.next(false);
        void this.router.navigate(['/login']);
      })
    );
  }

  private setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
    this.getUser().subscribe(user => {
      localStorage.setItem('user_id', String(user.id));
    });
  }

  setUserPermissions(perms: string[], isSuperAdmin = false) {
    // console.log('Seteando permisos:', perms);
    this.permissionsSubject.next(perms);
    this.superAdminSubject.next(isSuperAdmin);
  }

  hasPermission(permission: string): boolean {
    return this.permissionsSubject.getValue().includes(permission);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }
    const payload = JSON.parse(atob(token.split('.')[1]));
    const exp = payload.exp * 1000;
    return Date.now() < exp;
  }

  getUser(): Observable<AuthUser> {
    const token = this.getToken();
    if (!token) {
      throw new Error('No token found');
    }

    return this.httpClient.post<AuthUser>(this.ME_URL, {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  updateProfile(data: UpdateProfileRequest): Observable<ProfileUpdateResponse> {
    const token = this.getToken();

    return this.httpClient.patch<ProfileUpdateResponse>(`${URL_SERVICIOS}/auth/profile`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    }).pipe(
      tap(response => {
        if (response.data.access_token) {
          localStorage.setItem(this.tokenKey, response.data.access_token);
        }
      })
    );
  }
}
