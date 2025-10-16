"""Punto de entrada FastAPI.
Registra routers y eventos de ciclo de vida.
"""
import logging
from fastapi import FastAPI
from aplicacion.nucleo.config import settings
from aplicacion.nucleo.security import fetch_jwks

from aplicacion.infraestructura.db.session import create_tables, init_engine
from aplicacion.api.v1.auth import router as auth_router
from aplicacion.api.v1.images import router as images_router
from aplicacion.api.v1.transactions import router as transactions_router

logger = logging.getLogger(__name__)
logging.basicConfig(level=settings.LOG_LEVEL)

app = FastAPI(title="Melanoma Backend", version="1.0.0")

@app.on_event("startup")
async def startup_event():
    logger.info("Iniciando aplicación...")
    await init_engine()
    await create_tables()
    await fetch_jwks()
    logger.info("Aplicación iniciada.")

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Apagando aplicación...")

# Routers
app.include_router(auth_router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(images_router, prefix="/api/v1/images", tags=["images"])
app.include_router(transactions_router, prefix="/api/v1/transactions", tags=["transactions"])

@app.get("/health")
async def health():
    return {"status": "ok", "env": settings.ENV}
