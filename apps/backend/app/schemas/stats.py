from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

from app.schemas.region import RegionResponse


class PeriodStats(BaseModel):
    start: datetime
    end: datetime
    new_users: int
    new_parts: int
    transactions_count: Optional[int] = None


class ConditionBreakdownItem(BaseModel):
    condition: str
    count: int


class CategoryBreakdownItem(BaseModel):
    category_id: int
    category_name: str
    count: int


class RegionCountItem(BaseModel):
    region_name: str
    count: int


class CoverageAdminBrief(BaseModel):
    id: int
    full_name: Optional[str] = None
    email: EmailStr


class RegionCoverageItem(BaseModel):
    region_id: int
    region_name: str
    admin: Optional[CoverageAdminBrief] = None
    parts_count: int


class StatsSectorResponse(BaseModel):
    region: RegionResponse
    total_users: int
    total_parts: int
    transactions_count: Optional[int] = None
    last_24h: PeriodStats
    last_week: PeriodStats
    last_month: PeriodStats
    by_condition: List[ConditionBreakdownItem]
    by_category: List[CategoryBreakdownItem]


class StatsGlobalResponse(BaseModel):
    total_users: int
    total_parts: int
    transactions_count: Optional[int] = None
    last_24h: PeriodStats
    last_week: PeriodStats
    last_month: PeriodStats
    by_condition: List[ConditionBreakdownItem]
    by_category: List[CategoryBreakdownItem]
    top_regions: List[RegionCountItem]
    region_coverage: List[RegionCoverageItem]