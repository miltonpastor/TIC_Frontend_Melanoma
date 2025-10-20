import { Injectable } from '@angular/core';
import { Global } from './global';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  RegisterRequest,
  RegisterResponse,
  LoginRequest,
  LoginResponse,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ConfirmSignupRequest,
  ResendConfirmationRequest,
  SimpleStatusResponse,
  MeResponse
} from '../../features/auth/models/auth.model';
import { TokenService } from './token.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly url = `${Global.url}/auth`;

  constructor(
    private readonly _http: HttpClient,
    private readonly _tokenService: TokenService,
    private readonly _router: Router,
  ) { }

  register(data: RegisterRequest): Observable<RegisterResponse> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    return this._http.post<RegisterResponse>(`${this.url}/register`, data, { headers });
  }

  login(data: LoginRequest): Observable<LoginResponse> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    return this._http
      .post<LoginResponse>(`${this.url}/login`, data, { headers })
      .pipe(
        tap((response) => {
          this._tokenService.saveTokens(
            response.access_token,
            response.id_token,
            response.refresh_token
          );
        }),
      );
  }

  confirmSignup(data: ConfirmSignupRequest): Observable<SimpleStatusResponse> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    return this._http.post<SimpleStatusResponse>(`${this.url}/confirm-signup`, data, { headers });
  }

  resendConfirmation(data: ResendConfirmationRequest): Observable<SimpleStatusResponse> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    return this._http.post<SimpleStatusResponse>(`${this.url}/resend-confirmation`, data, { headers });
  }

  forgotPassword(data: ForgotPasswordRequest): Observable<any> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    return this._http.post(`${this.url}/forgot-password`, data, { headers });
  }

  resetPassword(data: ResetPasswordRequest): Observable<SimpleStatusResponse> {
    const headers = new HttpHeaders().set('Content-Type', 'application/json');
    return this._http.post<SimpleStatusResponse>(`${this.url}/reset-password`, data, { headers });
  }

  // TODO: definir endpoint en el backend
  me(): Observable<MeResponse> {
    return this._http.get<MeResponse>(`${this.url}/me`);
  }

  logout(): void {
    this._tokenService.clearTokens();
    this._router.navigate(['/auth/login']);
  }

  isAuthenticated(): boolean {
    return this._tokenService.isAuthenticated();
  }
}
