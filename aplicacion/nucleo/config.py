"""Configuración central del backend.
Lee variables de entorno y expone objeto Config.
"""
from pydantic import BaseSettings, AnyHttpUrl, validator
from typing import List
import os

class Settings(BaseSettings):
    DATABASE_URL: str
    S3_ENDPOINT_URL: AnyHttpUrl
    S3_BUCKET: str
    AWS_ACCESS_KEY_ID: str
    AWS_SECRET_ACCESS_KEY: str
    S3_REGION: str

    COGNITO_USER_POOL_ID: str
    COGNITO_CLIENT_ID: str
    COGNITO_REGION: str
    COGNITO_CLIENT_SECRET: str | None = None

    CNN_VM_URL: AnyHttpUrl
    TRANSFORMER_VM_URL: AnyHttpUrl

    MIN_IMAGE_SIZE_BYTES: int
    MAX_IMAGE_SIZE_BYTES: int
    ALLOWED_IMAGE_MIME_TYPES: str

    MODEL_TIMEOUT_SECONDS: int
    DEFAULT_PAGE_LIMIT: int = 20
    LOG_LEVEL: str = "INFO"
    ENV: str

    @property
    def allowed_mime_types(self) -> List[str]:
        return [m.strip() for m in self.ALLOWED_IMAGE_MIME_TYPES.split(',') if m.strip()]

    @validator("DATABASE_URL")
    def validate_db_url(cls, v):
        if not v.startswith("postgresql+asyncpg://"):
            raise ValueError("DATABASE_URL debe usar driver asyncpg: postgresql+asyncpg://")
        return v

settings = Settings(_env_file=os.getenv("ENV_FILE", ".env"), _env_file_encoding="utf-8")
