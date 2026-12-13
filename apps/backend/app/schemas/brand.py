from pydantic import BaseModel
from typing import List

class BrandBase(BaseModel):
    name: str
    slug: str
    is_premium: bool

class BrandResponse(BrandBase):
    id: int
    model_config = {"from_attributes": True}