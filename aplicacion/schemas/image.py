from pydantic import BaseModel, Field
from typing import Optional

class ImageUploadBase64Request(BaseModel):
    filename: str = Field(example="lesion.jpg")
    content_base64: str
    model_type: str = Field(regex="^(cnn|transformers)$")

class ImageUploadResponse(BaseModel):
    transaction_id: int
    s3_url: str
    result: dict
