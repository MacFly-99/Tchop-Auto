from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.models import CarModel
from app.schemas import CarModelResponse

router = APIRouter(prefix="/car-models", tags=["Modèles de voitures"])

@router.get("/", response_model=List[CarModelResponse])
def get_car_models(
    db: Session = Depends(get_db),
    brand_id: Optional[int] = Query(None, description="Filtrer les modèles par marque")
):
    """
    Récupère la liste des modèles de voitures.
    On peut optionnellement filtrer par marque (ex: brand_id=1 pour Renault).
    """
    query = db.query(CarModel)
    
    if brand_id:
        query = query.filter(CarModel.brand_id == brand_id)
        
    return query.all()