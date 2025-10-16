from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from aplicacion.schemas.transaction import TransactionListResponse, TransactionItem
from aplicacion.nucleo.security import get_current_user
from aplicacion.infraestructura.db.session import get_session
from aplicacion.infraestructura.db.repository import list_transactions_by_user, get_or_create_user

router = APIRouter()

@router.get('/', response_model=TransactionListResponse)
async def list_transactions(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    user=Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
):
    try:
        local_user = await get_or_create_user(session, cognito_sub=user['user_id'], email=user.get('email') or 'unknown@example.com')
        txns = await list_transactions_by_user(session, local_user.id, limit, offset)
        items = [TransactionItem(id=t.id, timestamp=t.timestamp, model_type=t.model_type, s3_url=t.s3_url, result_json=t.result_json) for t in txns]
        return TransactionListResponse(total=len(items), items=items)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
