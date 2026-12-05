import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AuthTokens } from '../models/interfaces';

const TOKEN_KEY   = 'thozhan_access_token';
const REFRESH_KEY = 'thozhan_refresh_token';
const USER_KEY    = 'thozhan_admin_user';
const SUPER_KEY   = 'thozhan_admin_super';

export interface AdminProfile {
  username: string;
  email: string;
  is_superuser: boolean;
  is_staff: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http   = inject(HttpClient);
  private router = inject(Router);

  // Angular Signals for reactive auth state
  private _isAuthenticated = signal<boolean>(this.hasValidToken());
  private _username        = signal<string>(this.getSavedUsername());
  private _isSuperuser     = signal<boolean>(localStorage.getItem(SUPER_KEY) === 'true');

  readonly isAuthenticated = this._isAuthenticated.asReadonly();
  readonly username        = this._username.asReadonly();
  readonly isSuperuser     = this._isSuperuser.asReadonly();
  readonly isAdmin         = computed(() => this._isAuthenticated());

  // ── Login ─────────────────────────────────────────────────
  login(username: string, password: string): Observable<AuthTokens> {
    return this.http.post<AuthTokens>('/api/v1/auth/token/', { username, password }).pipe(
      tap(tokens => {
        localStorage.setItem(TOKEN_KEY,   tokens.access);
        localStorage.setItem(REFRESH_KEY, tokens.refresh);
        localStorage.setItem(USER_KEY,    username);
        this._isAuthenticated.set(true);
        this._username.set(username);
      }),
      catchError(err => {
        this._isAuthenticated.set(false);
        return throwError(() => err);
      })
    );
  }

  // ── Verify Session Against Django Server ──────────────────
  verifySession(): Observable<AdminProfile> {
    return this.http.get<AdminProfile>('/api/v1/admin/me/').pipe(
      tap(profile => {
        this._username.set(profile.username);
        this._isSuperuser.set(profile.is_superuser);
        localStorage.setItem(USER_KEY, profile.username);
        localStorage.setItem(SUPER_KEY, String(profile.is_superuser));
      }),
      catchError(err => {
        if (err?.status === 401 || err?.status === 403) {
          this.logout();
        }
        return throwError(() => err);
      })
    );
  }

  // ── Change Password ───────────────────────────────────────
  changePassword(current_password: string, new_password: string): Observable<{ status: string }> {
    return this.http.post<{ status: string }>('/api/v1/auth/change-password/', {
      current_password,
      new_password
    });
  }

  // ── Logout ────────────────────────────────────────────────
  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(SUPER_KEY);
    this._isAuthenticated.set(false);
    this._isSuperuser.set(false);
    this._username.set('');
    this.router.navigate(['/admin/login']);
  }

  // ── Token Refresh ─────────────────────────────────────────
  refreshToken(): Observable<{ access: string }> {
    const refresh = localStorage.getItem(REFRESH_KEY);
    if (!refresh) return throwError(() => new Error('No refresh token'));

    return this.http.post<{ access: string }>('/api/v1/auth/token/refresh/', { refresh }).pipe(
      tap(res => {
        localStorage.setItem(TOKEN_KEY, res.access);
      }),
      catchError(err => {
        this.logout();
        return throwError(() => err);
      })
    );
  }

  // ── Getters ───────────────────────────────────────────────
  getAccessToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  hasValidToken(): boolean {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return false;
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return false;
      const payload = JSON.parse(atob(parts[1]));
      const valid = typeof payload.exp === 'number' && payload.exp * 1000 > Date.now();
      if (!valid) {
        localStorage.removeItem(TOKEN_KEY);
      }
      return valid;
    } catch {
      return false;
    }
  }

  private getSavedUsername(): string {
    return localStorage.getItem(USER_KEY) || '';
  }
}
