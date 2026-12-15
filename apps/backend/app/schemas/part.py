from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
from app.models.part import ConditionEnum
from app.schemas.category import CategoryResponse
from app.schemas.car_model import CarModelWithBrandResponse
from app.models.user import UserRole


# --- Image ---
class PartImageResponse(BaseModel):
    id: int
    part_id: int
    filename: str
    url: str
    is_primary: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# --- Base commune ---
class PartBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    description: str = Field(..., min_length=10)
    price: float = Field(..., gt=0, description="Prix strictement positif en euros")
    condition: ConditionEnum
    zip_code: Optional[str] = Field(None, pattern=r"^\d{5}$", description="5 chiffres (France)")
    city: Optional[str] = Field(None, max_length=100)
    region: Optional[str] = Field(None, max_length=100)
    stock: int = Field(1, ge=0, le=999)


# --- Création ---
class PartCreate(PartBase):
    category_id: int
    car_model_id: int


# --- Mise à jour (tous les champs optionnels) ---
class PartUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=150)
    description: Optional[str] = Field(None, min_length=10)
    price: Optional[float] = Field(None, gt=0)
    condition: Optional[ConditionEnum] = None
    zip_code: Optional[str] = Field(None, pattern=r"^\d{5}$")
    city: Optional[str] = Field(None, max_length=100)
    region: Optional[str] = Field(None, max_length=100)
    stock: Optional[int] = Field(None, ge=0, le=999)
    category_id: Optional[int] = None
    car_model_id: Optional[int] = None
    is_active: Optional[bool] = None  # pause / reprise par le propriétaire


# --- Réponse publique ---
class PartResponse(PartBase):
    id: int
    slug: str
    is_active: bool
    created_at: datetime
    category: CategoryResponse
    car_model: CarModelWithBrandResponse
    images: List[PartImageResponse] = []

    model_config = {"from_attributes": True}


# --- Réponse admin (ajoute vendeur + deleted_at) ---
class SellerSummary(BaseModel):
    id: int
    full_name: Optional[str] = None
    email: EmailStr
    role: UserRole

    model_config = {"from_attributes": True}


class PartAdminResponse(PartResponse):
    deleted_at: Optional[datetime] = None
    seller: Optional[SellerSummary] = None