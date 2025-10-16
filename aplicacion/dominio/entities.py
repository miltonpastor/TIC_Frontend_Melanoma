"""Entidades del dominio usando SQLModel."""
from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    cognito_sub: str = Field(index=True, unique=True)
    email: str = Field(index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Transaction(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(index=True, foreign_key="user.id")
    timestamp: datetime = Field(default_factory=datetime.utcnow, index=True)
    model_type: str
    s3_url: str
    result_json: str  # se guarda JSON como string
