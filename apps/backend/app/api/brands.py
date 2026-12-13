from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from typing import List
from app.core.database import get_db
from app.models import Brand
from app.schemas import BrandResponse

router = APIRouter(prefix="/brands", tags=["Marques"])

@router.get("/", response_model=List[BrandResponse])
def get_brands(db: Session = Depends(get_db)):
    return db.query(Brand).options(joinedload(Brand.models)).all()