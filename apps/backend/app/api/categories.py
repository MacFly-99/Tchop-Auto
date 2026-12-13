from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models import Category
from app.schemas import CategoryResponse

router = APIRouter(prefix="/categories", tags=["Catégories"])

@router.get("/", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    """Récupère toutes les catégories de pièces."""
    return db.query(Category).all()