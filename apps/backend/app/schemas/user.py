from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from app.models.user import UserRole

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

class UserResponse(UserBase):
    id: int
    role: UserRole
    is_active: bool
    created_at: datetime
    model_config = {"from_attributes": True}

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    postal_code: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None

class UserRoleUpdate(BaseModel):
    role: UserRole

class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)

class PasswordReset(BaseModel):
    new_password: str = Field(min_length=8)

class AccountDelete(BaseModel):
    password: str