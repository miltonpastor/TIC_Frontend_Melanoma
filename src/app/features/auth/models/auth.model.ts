// Request Models
export interface RegisterRequest {
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  code: string;
  new_password: string;
}

export interface ConfirmSignupRequest {
  email: string;
  code: string;
}

export interface ResendConfirmationRequest {
  email: string;
}

// Response Models
export interface RegisterResponse {
  user_sub: string;
  status: string;
  message: string;
}

export interface LoginResponse {
  id_token: string;
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
}

export interface SimpleStatusResponse {
  status: string;
  message: string;
}

export interface MeResponse {
  user_id: string;
  email: string | null;
}
