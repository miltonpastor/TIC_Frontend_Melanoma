"""Cliente S3 (MinIO compatible) para subir imágenes."""
import boto3
from botocore.client import Config
import logging
from aplicacion.nucleo.config import settings

logger = logging.getLogger(__name__)

_session = None
_s3 = None

def _init():
    global _session, _s3
    if _s3 is None:
        _session = boto3.session.Session(
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.S3_REGION,
        )
        _s3 = _session.client(
            's3',
            endpoint_url=settings.S3_ENDPOINT_URL,
            config=Config(signature_version='s3v4'),
        )
        # Crear bucket si no existe
        try:
            _s3.head_bucket(Bucket=settings.S3_BUCKET)
        except Exception:
            logger.info("Bucket %s no existe. Creando...", settings.S3_BUCKET)
            _s3.create_bucket(Bucket=settings.S3_BUCKET)

def upload_image(image_bytes: bytes, key_prefix: str) -> str:
    if _s3 is None:
        _init()
    _s3.put_object(Bucket=settings.S3_BUCKET, Key=key_prefix, Body=image_bytes, ContentType='image/jpeg')
    url = f"{settings.S3_ENDPOINT_URL}/{settings.S3_BUCKET}/{key_prefix}"
    return url
