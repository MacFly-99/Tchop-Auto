from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models import Region
from app.schemas import RegionResponse

router = APIRouter(prefix="/regions", tags=["Régions"])


@router.get("/", response_model=List[RegionResponse])
def get_regions(db: Session = Depends(get_db)):
    """Liste les 13 régions françaises (référentiel immuable)."""
    return db.query(Region).order_by(Region.name.asc()).all()