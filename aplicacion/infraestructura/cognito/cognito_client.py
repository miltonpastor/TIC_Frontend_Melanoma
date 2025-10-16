"""Cliente simplificado para AWS Cognito usando boto3.
NOTA: Debes rellenar variables de entorno con IDs reales del User Pool y App Client.
"""
import boto3
import logging
from botocore.exceptions import ClientError
from aplicacion.nucleo.config import settings
import hmac
import hashlib
import base64

logger = logging.getLogger(__name__)

_client = None

def _init():
    global _client
    if _client is None:
        _client = boto3.client('cognito-idp', region_name=settings.COGNITO_REGION)

def _secret_hash(username: str) -> str | None:
    """Genera SECRET_HASH si hay client secret configurado.
    Fórmula: Base64( HMAC_SHA256(client_secret, username + client_id) )
    """
    if not settings.COGNITO_CLIENT_SECRET:
        return None
    msg = (username + settings.COGNITO_CLIENT_ID).encode('utf-8')
    key = settings.COGNITO_CLIENT_SECRET.encode('utf-8')
    dig = hmac.new(key, msg, hashlib.sha256).digest()
    return base64.b64encode(dig).decode()

def register_user(email: str, password: str) -> dict:
    _init()
    try:
        params = {
            'ClientId': settings.COGNITO_CLIENT_ID,
            'Username': email,
            'Password': password,
            'UserAttributes': [{'Name': 'email', 'Value': email}],
        }
        sh = _secret_hash(email)
        if sh:
            params['SecretHash'] = sh
        resp = _client.sign_up(**params)
        return {'user_sub': resp['UserSub'], 'status': 'OK', 'message': 'Registro iniciado. Verifica email si está configurado.'}
    except ClientError as e:
        logger.error("Error registrando usuario: %s", e)
        raise

def login_user(email: str, password: str) -> dict:
    _init()
    try:
        auth_params = {'USERNAME': email, 'PASSWORD': password}
        sh = _secret_hash(email)
        if sh:
            auth_params['SECRET_HASH'] = sh
        resp = _client.initiate_auth(
            ClientId=settings.COGNITO_CLIENT_ID,
            AuthFlow='USER_PASSWORD_AUTH',
            AuthParameters=auth_params,
        )
        return {
            'id_token': resp['AuthenticationResult'].get('IdToken'),
            'access_token': resp['AuthenticationResult'].get('AccessToken'),
            'refresh_token': resp['AuthenticationResult'].get('RefreshToken'),
            'expires_in': resp['AuthenticationResult'].get('ExpiresIn'),
            'token_type': resp['AuthenticationResult'].get('TokenType'),
        }
    except ClientError as e:
        logger.error("Error login usuario: %s", e)
        raise

def forgot_password(email: str) -> dict:
    _init()
    try:
        params = {
            'ClientId': settings.COGNITO_CLIENT_ID,
            'Username': email,
        }
        sh = _secret_hash(email)
        if sh:
            params['SecretHash'] = sh
        _client.forgot_password(**params)
        return {'status': 'OK', 'message': 'Proceso de recuperación iniciado. Revisa email.'}
    except ClientError as e:
        logger.error("Error forgot password: %s", e)
        raise

def confirm_signup(email: str, code: str) -> dict:
    """Confirma el registro usando el código enviado por Cognito."""
    _init()
    try:
        params = {
            'ClientId': settings.COGNITO_CLIENT_ID,
            'Username': email,
            'ConfirmationCode': code,
        }
        sh = _secret_hash(email)
        if sh:
            params['SecretHash'] = sh
        _client.confirm_sign_up(**params)
        return {'status': 'OK', 'message': 'Usuario confirmado'}
    except ClientError as e:
        logger.error("Error confirmando signup: %s", e)
        raise

def resend_confirmation(email: str) -> dict:
    """Reenvía código de confirmación."""
    _init()
    try:
        params = {
            'ClientId': settings.COGNITO_CLIENT_ID,
            'Username': email,
        }
        sh = _secret_hash(email)
        if sh:
            params['SecretHash'] = sh
        _client.resend_confirmation_code(**params)
        return {'status': 'OK', 'message': 'Código reenviado'}
    except ClientError as e:
        logger.error("Error reenviando código: %s", e)
        raise