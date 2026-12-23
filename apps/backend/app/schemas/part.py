from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
from app.models.part import ConditionEnum
from app.schemas.category import CategoryResponse
from app.schemas.car_model import CarModelWithBrandResponse
from app.models.user import UserRole


class PartImageResponse(BaseModel):
    id: int
    part_id: int
    filename: str
    url: str
    is_primary: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class PartBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    description: str = Field(..., min_length=10)
    price: float = Field(..., gt=0, description="Prix strictement positif en euros")
    condition: ConditionEnum
    zip_code: str = Field(..., pattern=r"^\d{5}$", description="5 chiffres (France)")
    city: str = Field(..., min_length=2, max_length=100)
    region: str = Field(..., min_length=2, max_length=100)
    stock: int = Field(1, ge=0, le=999)


class PartCreate(PartBase):
    category_id: int
    car_model_id: int


class PartUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=150)
    description: Optional[str] = Field(None, min_length=10)
    price: Optional[float] = Field(None, gt=0)
    condition: Optional[ConditionEnum] = None
    zip_code: Optional[str] = Field(None, pattern=r"^\d{5}$")
    city: Optional[str] = Field(None, min_length=2, max_length=100)
    region: Optional[str] = Field(None, min_length=2, max_length=100)
    stock: Optional[int] = Field(None, ge=0, le=999)
    category_id: Optional[int] = None
    car_model_id: Optional[int] = None
    is_active: Optional[bool] = None


class PartResponse(PartBase):
    id: int
    slug: str
    is_active: bool
    created_at: datetime
    # Nécessaire pour que le frontend détecte la propriété (désactiver
    # "Contacter le vendeur" si c'est sa propre annonce)
    seller_id: Optional[int] = None
    category: CategoryResponse
    car_model: CarModelWithBrandResponse
    images: List[PartImageResponse] = []

    model_config = {"from_attributes": True}


class SellerSummary(BaseModel):
    id: int
    full_name: Optional[str] = None
    email: EmailStr
    role: UserRole

    model_config = {"from_attributes": True}


class PartAdminResponse(PartResponse):
    deleted_at: Optional[datetime] = None
    seller: Optional[SellerSummary] = None