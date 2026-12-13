import enum
from sqlalchemy import Column, Integer, String, Text, Numeric, ForeignKey, DateTime, Enum, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class ConditionEnum(str, enum.Enum):
    ORIGINE = "origine"
    ADAPTABLE = "adaptable"
    OCCASION = "occasion"
    RECONDITIONNE = "reconditionne"

class Part(Base):
    __tablename__ = "parts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False, index=True)
    slug = Column(String(150), index=True, nullable=False)
    description = Column(Text, nullable=False)
    price = Column(Numeric(10, 2), nullable=False)
    condition = Column(Enum(ConditionEnum), nullable=False, default=ConditionEnum.OCCASION)
    stock = Column(Integer, default=1, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    
    zip_code = Column(String(10), index=True, nullable=True)
    city = Column(String(100), index=True, nullable=True)
    region = Column(String(100), index=True, nullable=True)
    
    # Clés étrangères
    category_id = Column(Integer, ForeignKey("categories.id", ondelete="RESTRICT"), nullable=False)
    car_model_id = Column(Integer, ForeignKey("car_models.id", ondelete="RESTRICT"), nullable=False)
    
    # Lien vers le vendeur
    seller_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relations
    category = relationship("Category", back_populates="parts")
    car_model = relationship("CarModel", back_populates="parts")
    seller = relationship("User", back_populates="parts")