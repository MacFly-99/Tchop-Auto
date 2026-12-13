from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from app.core.database import get_db
from app.models import Part, CarModel
from app.schemas import PartResponse

router = APIRouter(prefix="/parts", tags=["Pièces"])

@router.get("/", response_model=List[PartResponse])
def get_parts(
    db: Session = Depends(get_db),
    brand_id: Optional[int] = Query(None, description="Filtrer par marque"),
    category_id: Optional[int] = Query(None, description="Filtrer par catégorie"),
    condition: Optional[str] = Query(None, description="Filtrer par état"),
    min_price: Optional[float] = Query(None, description="Prix minimum"),
    max_price: Optional[float] = Query(None, description="Prix maximum"),
    city: Optional[str] = Query(None, description="Filtrer par ville"),
    region: Optional[str] = Query(None, description="Filtrer par région"),
    zip_code: Optional[str] = Query(None, description="Filtrer par code postal"),
):
    """
    Récupère les pièces avec tous les filtres possibles.
    Grâce aux schémas imbriqués, la réponse inclura automatiquement 
    la marque, le modèle et la catégorie.
    """
    query = db.query(Part).options(
        joinedload(Part.category),
        joinedload(Part.car_model).joinedload(CarModel.brand)
    ).filter(Part.is_active == True)

    # Application des filtres
    if brand_id:
        query = query.join(Part.car_model).filter(CarModel.brand_id == brand_id)
    if category_id:
        query = query.filter(Part.category_id == category_id)
    if condition:
        query = query.filter(Part.condition == condition)
    if min_price is not None:
        query = query.filter(Part.price >= min_price)
    if max_price is not None:
        query = query.filter(Part.price <= max_price)
    if city:
        query = query.filter(Part.city.ilike(f"%{city}%"))
    if region:
        query = query.filter(Part.region.ilike(f"%{region}%"))
    if zip_code:
        # Pour le code postal, on cherche souvent par préfixe (ex: 75 pour Paris)
        query = query.filter(Part.zip_code.ilike(f"{zip_code}%"))

    return query.all()