from pydantic import BaseModel, EmailStr

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str

class RegisterResponse(BaseModel):
    user_sub: str
    status: str
    message: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class LoginResponse(BaseModel):
    id_token: str
    access_token: str
    refresh_token: str | None = None
    expires_in: int
    token_type: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ConfirmSignupRequest(BaseModel):
    email: EmailStr
    code: str

class ResendConfirmationRequest(BaseModel):
    email: EmailStr

class SimpleStatusResponse(BaseModel):
    status: str
    message: str

class MeResponse(BaseModel):
    user_id: str
    email: EmailStr | None
