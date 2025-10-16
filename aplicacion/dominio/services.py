"""Casos de uso del dominio."""
import uuid
import json
from datetime import datetime
import logging
from typing import Dict

from aplicacion.utils.validators import validate_image
from aplicacion.infraestructura.s3.s3_client import upload_image
from aplicacion.interfaces.ml_client import send_to_cnn, send_to_transformer
from aplicacion.infraestructura.db.repository import create_transaction

logger = logging.getLogger(__name__)

async def process_image(user_id: int, image_bytes: bytes, filename: str, model_type: str, session) -> Dict:
    """Orquesta procesamiento de imagen.
    1. Validar imagen
    2. Subir a S3
    3. Enviar a modelo ML seleccionado
    4. Guardar transacción
    5. Retornar resultado
    """
    validate_image(image_bytes, filename)
    ts = datetime.utcnow().strftime("%Y%m%d%H%M%S")
    key = f"user_{user_id}/{ts}_{uuid.uuid4().hex}_{filename}"
    s3_url = upload_image(image_bytes, key_prefix=key)

    if model_type == 'cnn':
        result = await send_to_cnn(image_bytes)
    elif model_type == 'transformers':
        result = await send_to_transformer(image_bytes)
    else:
        raise ValueError("model_type inválido. Use 'cnn' o 'transformers'.")

    # Guardar transacción
    txn = await create_transaction(session, user_id=user_id, model_type=model_type, s3_url=s3_url, result_json=json.dumps(result))

    logger.info("Transacción creada id=%s para user_id=%s", txn.id, user_id)
    return {"transaction_id": txn.id, "s3_url": s3_url, "result": result}
