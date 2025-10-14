import { Injectable } from '@angular/core';
import { Global } from './global';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Auth } from '../../features/auth/models/auth.model';
//import { TokenService } from './token.service';
import { Router } from '@angular/router';
//import { RoleService } from './role.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly url = `${Global.url}/auth`;

  constructor(
    private readonly _http: HttpClient,
    //private readonly _tokenService: TokenService,
    //private readonly _roleService: RoleService,
    private readonly _router: Router,
  ) { }

  login(email: string, password: string): Observable<Auth> {
    const body = { email, password };
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    return this._http
      .post<Auth>(`${this.url}/login`, body, { headers, withCredentials: true })
      .pipe(
        tap(() => {
          // No guardar token, se maneja por cookie
        }),
      );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  logout(): Observable<any> {
    return this._http.post(`${this.url}/logout`, {}, { withCredentials: true });
  }

  sendCode(email: string, type: string): Observable<{ message: string }> {
    const body = { email, type };
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    return this._http.post<{ message: string }>(`${this.url}/send-code`, body, {
      headers,
    });
  }

  verifyCode(email: string, code: string, type: string): Observable<string> {
    const body = { email, code, type }; // Objeto con el código
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    return this._http.post<string>(`${this.url}/verify-code`, body, {
      headers,
    });
  }

  changePassword(
    email: string,
    code: string,
    newPassword: string,
  ): Observable<boolean> {
    const body = { email, code, newPassword };
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    return this._http.patch<boolean>(`${this.url}/change-password`, body, {
      headers,
    });
  }
}
