"""Cliente para enviar imágenes a las VMs de modelos ML."""
import httpx
import logging
from typing import Dict
from aplicacion.nucleo.config import settings

logger = logging.getLogger(__name__)

async def send_to_model(vm_url: str, image_bytes: bytes) -> Dict:
    url = vm_url.rstrip('/') + '/predict'
    try:
        async with httpx.AsyncClient(timeout=settings.MODEL_TIMEOUT_SECONDS) as client:
            files = {'file': ('image.jpg', image_bytes, 'image/jpeg')}
            resp = await client.post(url, files=files)
            resp.raise_for_status()
            return resp.json()
    except httpx.HTTPError as e:
        logger.error("Error enviando a modelo %s: %s", vm_url, e)
        raise

async def send_to_cnn(image_bytes: bytes) -> Dict:
    return await send_to_model(settings.CNN_VM_URL, image_bytes)

async def send_to_transformer(image_bytes: bytes) -> Dict:
    return await send_to_model(settings.TRANSFORMER_VM_URL, image_bytes)
