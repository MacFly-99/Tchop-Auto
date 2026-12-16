from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from app.models.user import UserRole
from app.schemas.region import RegionResponse


class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    address: Optional[str] = None
    postal_code: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = "France"


class UserCreate(UserBase):
    password: str = Field(min_length=8)
    role: UserRole = UserRole.USER
    region_id: Optional[int] = None  # Super Admin uniquement (ignoré pour admin secteur)


class UserResponse(UserBase):
    id: int
    role: UserRole
    is_active: bool
    created_at: datetime
    region: Optional[RegionResponse] = None
    admin_region: Optional[RegionResponse] = None
    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    postal_code: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    region_id: Optional[int] = None


class UserRoleUpdate(BaseModel):
    role: UserRole


class UserAdminRegionUpdate(BaseModel):
    region_id: int


class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)


class PasswordReset(BaseModel):
    new_password: str = Field(min_length=8)


class AccountDelete(BaseModel):
    password: str