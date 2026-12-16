import enum
from sqlalchemy import (
    String,
    Boolean,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func
from datetime import datetime
from typing import Optional, List, TYPE_CHECKING
from app.core.database import Base

if TYPE_CHECKING:
    from app.models.part import Part
    from app.models.region import Region


class UserRole(str, enum.Enum):
    USER = "user"
    ADMIN = "admin"
    SUPER_ADMIN = "super_admin"


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        # Contrainte BDD : une région ne peut être assignée qu'à un seul admin.
        # Index unique partiel (ignoré quand admin_region_id est NULL).
        Index(
            "uq_users_admin_region_id",
            "admin_region_id",
            unique=True,
            sqlite_where=text("admin_region_id IS NOT NULL"),
            postgresql_where=text("admin_region_id IS NOT NULL"),
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    email: Mapped[str] = mapped_column(
        String(100), unique=True, index=True, nullable=False
    )
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    # Adresse personnelle
    address: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    postal_code: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    city: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    country: Mapped[Optional[str]] = mapped_column(
        String(100), nullable=True, default="France"
    )

    # Région de résidence personnelle (obligatoire pour devenir admin secteur)
    region_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("regions.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    # Région assignée en tant qu'admin secteur (unique via index partiel ci-dessus)
    admin_region_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("regions.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    # RBAC
    role: Mapped[UserRole] = mapped_column(
        Enum(UserRole), default=UserRole.USER, nullable=False
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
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
    parts: Mapped[List["Part"]] = relationship("Part", back_populates="seller")
    region: Mapped[Optional["Region"]] = relationship(
        "Region", foreign_keys=[region_id]
    )
    admin_region: Mapped[Optional["Region"]] = relationship(
        "Region", foreign_keys=[admin_region_id]
    )