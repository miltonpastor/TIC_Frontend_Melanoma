from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from fastapi import Body
import base64
from sqlalchemy.ext.asyncio import AsyncSession
from aplicacion.schemas.image import ImageUploadBase64Request, ImageUploadResponse
from aplicacion.nucleo.security import get_current_user
from aplicacion.infraestructura.db.session import get_session
from aplicacion.dominio.services import process_image
from aplicacion.infraestructura.db.repository import get_or_create_user
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post('/upload', response_model=ImageUploadResponse)
async def upload_image(
    file: UploadFile | None = File(default=None),
    base64_payload: ImageUploadBase64Request | None = Body(default=None),
    user=Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
):
    if file is None and base64_payload is None:
        raise HTTPException(status_code=400, detail="Debe enviar multipart file o JSON base64")

    if file is not None:
        image_bytes = await file.read()
        filename = file.filename
        model_type = 'cnn'  # default si multipart; TODO: permitir query param model_type
    else:
        try:
            image_bytes = base64.b64decode(base64_payload.content_base64)
        except Exception:
            raise HTTPException(status_code=400, detail="Base64 inválido")
        filename = base64_payload.filename
        model_type = base64_payload.model_type

    # Obtener / crear usuario local
    local_user = await get_or_create_user(
        session,
        cognito_sub=user['user_id'],
        email=user.get('email') or 'unknown@example.com'
    )

    try:
        result = await process_image(local_user.id, image_bytes, filename, model_type, session)
        return ImageUploadResponse(**result)
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Error procesando imagen")
        raise HTTPException(status_code=500, detail="Error interno procesando la imagen")