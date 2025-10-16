"""Configuración de sesión async SQLModel."""
from sqlmodel import SQLModel
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from typing import AsyncGenerator
from aplicacion.nucleo.config import settings

_engine = None
_session_factory = None

async def init_engine():
    global _engine, _session_factory
    if _engine is None:
        _engine = create_async_engine(settings.DATABASE_URL, echo=False, future=True)
        _session_factory = sessionmaker(bind=_engine, class_=AsyncSession, expire_on_commit=False)

async def get_session() -> AsyncGenerator[AsyncSession, None]:
    if _session_factory is None:
        await init_engine()
    async with _session_factory() as session:  # type: ignore
        yield session

async def create_tables():
    if _engine is None:
        await init_engine()
    async with _engine.begin() as conn:  # type: ignore
        await conn.run_sync(SQLModel.metadata.create_all)
