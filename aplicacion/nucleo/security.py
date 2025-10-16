"""Seguridad y verificación de JWT de Cognito.
Descarga JWKS al iniciar y provee dependencia get_current_user.
"""
import httpx
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt
from jose import jwk
from jose.utils import base64url_decode
import logging
from typing import Dict, Any

from .config import settings

logger = logging.getLogger(__name__)
http_bearer = HTTPBearer(auto_error=True)

_jwks: Dict[str, Any] = {}

async def fetch_jwks() -> None:
    """Obtiene JWKS de Cognito y cachea por kid."""
    url = f"https://cognito-idp.{settings.COGNITO_REGION}.amazonaws.com/{settings.COGNITO_USER_POOL_ID}/.well-known/jwks.json"
    async with httpx.AsyncClient(timeout=10) as client:
        try:
            resp = await client.get(url)
            resp.raise_for_status()
            data = resp.json()
            global _jwks
            _jwks = {item['kid']: item for item in data.get('keys', [])}
            logger.info("JWKS descargado: %d claves", len(_jwks))
        except Exception as e:
            logger.error("Error obteniendo JWKS: %s", e)
            # Permitir continuar; validación fallará si se requiere auth real.

def _verify_signature(token: str, key_data: Dict[str, Any]) -> Dict[str, Any]:
    headers = jwt.get_unverified_header(token)
    public_key = jwk.construct(key_data)
    message, encoded_sig = token.rsplit('.', 1)
    decoded_sig = base64url_decode(encoded_sig.encode())
    if not public_key.verify(message.encode(), decoded_sig):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Firma JWT inválida")
    return jwt.get_unverified_claims(token)

async def get_current_user(creds: HTTPAuthorizationCredentials = Depends(http_bearer)):
    token = creds.credentials
    try:
        headers = jwt.get_unverified_header(token)
        kid = headers.get('kid')
        if kid not in _jwks:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Clave JWT no encontrada (kid)")
        claims = _verify_signature(token, _jwks[kid])
        # Validaciones mínimas
        if claims.get('token_use') not in ('id', 'access'):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Uso de token inválido")
        # TODO: validar exp, aud, iss
        user = {
            'user_id': claims.get('sub'),
            'email': claims.get('email'),
            'claims': claims,
        }
        return user
    except HTTPException:
        raise
    except Exception as e:
        logger.error("Error verificando JWT: %s", e)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token inválido")
