from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from app.models.user import UserRole
from app.schemas.region import RegionResponse


class DashboardPartSummary(BaseModel):
    """Résumé d'une annonce pour la liste 'Activité récente'."""
    id: int
    title: str
    slug: str
    price: float
    is_active: bool
    created_at: datetime
    primary_image_url: Optional[str] = None


class DashboardResponse(BaseModel):
    # Contexte utilisateur
    user_id: int
    full_name: Optional[str]
    email: str
    role: UserRole
    region: Optional[RegionResponse] = None
    member_since: datetime

    # KPI
    total_parts: int
    active_parts: int
    cart_items_count: int
    cart_total_amount: float
    stock_value: float

    # Activité récente
    recent_parts: List[DashboardPartSummary]