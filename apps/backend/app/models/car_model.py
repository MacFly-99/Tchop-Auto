from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class CarModel(Base):
    __tablename__ = "car_models"
    
    # Une marque ne peut pas avoir deux fois le même modèle
    __table_args__ = (UniqueConstraint('brand_id', 'slug', name='_brand_model_slug_uc'),)

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), nullable=False)
    slug = Column(String(50), index=True, nullable=False)
    brand_id = Column(Integer, ForeignKey("brands.id", ondelete="CASCADE"), nullable=False)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    brand = relationship("Brand", back_populates="models")
    parts = relationship("Part", back_populates="car_model")