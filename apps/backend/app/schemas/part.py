from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.part import ConditionEnum
from app.schemas.category import CategoryResponse
from app.schemas.car_model import CarModelWithBrandResponse

class PartBase(BaseModel):
    title: str
    description: str
    price: float
    condition: ConditionEnum
    zip_code: Optional[str] = None
    city: Optional[str] = None
    region: Optional[str] = None
    stock: int = 1

class PartCreate(PartBase):
    category_id: int
    car_model_id: int

class PartResponse(PartBase):
    id: int
    slug: str
    is_active: bool
    created_at: datetime
    category: CategoryResponse
    car_model: CarModelWithBrandResponse
    
    model_config = {"from_attributes": True}