"""Validadores para imágenes."""
import imghdr
from fastapi import HTTPException, status
from aplicacion.nucleo.config import settings

def validate_image(image_bytes: bytes, filename: str):
    size = len(image_bytes)
    if size < settings.MIN_IMAGE_SIZE_BYTES or size > settings.MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Tamaño de imagen fuera de límites")
    kind = imghdr.what(None, h=image_bytes)
    mime = f"image/{kind}" if kind else None
    if mime not in settings.allowed_mime_types:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Tipo de imagen no permitido")
