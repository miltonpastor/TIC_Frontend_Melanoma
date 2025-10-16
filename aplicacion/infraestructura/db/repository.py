"""Repositorio para transacciones."""
from typing import List
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession
from aplicacion.dominio.entities import Transaction, User

async def create_transaction(session: AsyncSession, user_id: int, model_type: str, s3_url: str, result_json: str) -> Transaction:
    txn = Transaction(user_id=user_id, model_type=model_type, s3_url=s3_url, result_json=result_json)
    session.add(txn)
    await session.commit()
    await session.refresh(txn)
    return txn

async def list_transactions_by_user(session: AsyncSession, user_id: int, limit: int, offset: int) -> List[Transaction]:
    stmt = select(Transaction).where(Transaction.user_id == user_id).order_by(Transaction.timestamp.desc()).limit(limit).offset(offset)
    result = await session.execute(stmt)
    return list(result.scalars().all())

async def get_or_create_user(session: AsyncSession, cognito_sub: str, email: str) -> User:
    stmt = select(User).where(User.cognito_sub == cognito_sub)
    result = await session.execute(stmt)
    user = result.scalar_one_or_none()
    if user:
        return user
    user = User(cognito_sub=cognito_sub, email=email)
    session.add(user)
    await session.commit()
    await session.refresh(user)
    return user
