from pydantic import BaseModel, Field
from typing import List
from app.schemas.part import PartResponse


class CartItemAdd(BaseModel):
    part_id: int
    quantity: int = Field(1, ge=1, le=99)


class CartItemUpdate(BaseModel):
    quantity: int = Field(..., ge=1, le=99)


class CartItemResponse(BaseModel):
    id: int
    quantity: int
    unit_price: float
    subtotal: float
    part: PartResponse


class CartResponse(BaseModel):
    items: List[CartItemResponse] = []
    total_items: int = 0
    total_amount: float = 0.0