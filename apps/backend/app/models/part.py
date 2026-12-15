import enum
from decimal import Decimal
from datetime import datetime
from typing import List, Optional, TYPE_CHECKING

from sqlalchemy import String, Text, Numeric, Integer, Boolean, ForeignKey, DateTime, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from app.core.database import Base

if TYPE_CHECKING:
    from app.models.category import Category
    from app.models.car_model import CarModel
    from app.models.user import User
    from app.models.part_image import PartImage


class ConditionEnum(str, enum.Enum):
    ORIGINE = "origine"
    ADAPTABLE = "adaptable"
    OCCASION = "occasion"
    RECONDITIONNE = "reconditionne"


class Part(Base):
    __tablename__ = "parts"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    slug: Mapped[str] = mapped_column(String(150), index=True, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    condition: Mapped[ConditionEnum] = mapped_column(
        Enum(ConditionEnum), nullable=False, default=ConditionEnum.OCCASION
    )
    stock: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    # Visibilité : pause/actif par le propriétaire
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Localisation
    zip_code: Mapped[Optional[str]] = mapped_column(String(10), index=True, nullable=True)
    city: Mapped[Optional[str]] = mapped_column(String(100), index=True, nullable=True)
    region: Mapped[Optional[str]] = mapped_column(String(100), index=True, nullable=True)

    # Clés étrangères
    category_id: Mapped[int] = mapped_column(
        ForeignKey("categories.id", ondelete="RESTRICT"), nullable=False
    )
    car_model_id: Mapped[int] = mapped_column(
        ForeignKey("car_models.id", ondelete="RESTRICT"), nullable=False
    )
    seller_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=True
    )

    # Soft delete
    deleted_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), onupdate=func.now()
    )

    # Relations
    category: Mapped["Category"] = relationship("Category", back_populates="parts")
    car_model: Mapped["CarModel"] = relationship("CarModel", back_populates="parts")
    seller: Mapped[Optional["User"]] = relationship("User", back_populates="parts")
    images: Mapped[List["PartImage"]] = relationship(
        "PartImage",
        back_populates="part",
        cascade="all, delete-orphan",
        order_by="PartImage.id",
    )