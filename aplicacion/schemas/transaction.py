from pydantic import BaseModel
from datetime import datetime

class TransactionItem(BaseModel):
    id: int
    timestamp: datetime
    model_type: str
    s3_url: str
    result_json: str

class TransactionListResponse(BaseModel):
    total: int
    items: list[TransactionItem]
