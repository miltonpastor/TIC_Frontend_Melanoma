from fastapi import APIRouter, HTTPException
import logging
from aplicacion.schemas.auth import (
    RegisterRequest, RegisterResponse, LoginRequest, LoginResponse,
    ForgotPasswordRequest, MeResponse, ConfirmSignupRequest, ResendConfirmationRequest,
    SimpleStatusResponse
)
from aplicacion.infraestructura.cognito.cognito_client import (
    register_user, login_user, forgot_password, confirm_signup, resend_confirmation
)
from aplicacion.nucleo.security import get_current_user
from fastapi import Depends

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post('/register', response_model=RegisterResponse)
def register(data: RegisterRequest):
    try:
        resp = register_user(data.email, data.password)
        return resp
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post('/login', response_model=LoginResponse)
def login(data: LoginRequest):
    try:
        resp = login_user(data.email, data.password)
        return resp
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post('/forgot-password')
def forgot(data: ForgotPasswordRequest):
    try:
        resp = forgot_password(data.email)
        return resp
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post('/confirm-signup', response_model=SimpleStatusResponse)
def confirm(data: ConfirmSignupRequest):
    try:
        resp = confirm_signup(data.email, data.code)
        return SimpleStatusResponse(**resp)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post('/resend-confirmation', response_model=SimpleStatusResponse)
def resend(data: ResendConfirmationRequest):
    try:
        resp = resend_confirmation(data.email)
        return SimpleStatusResponse(**resp)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get('/me', response_model=MeResponse)
async def me(user=Depends(get_current_user)):
    return MeResponse(user_id=user['user_id'], email=user.get('email'))
