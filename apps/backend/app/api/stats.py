from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session
from typing import Optional

from app.api.deps import get_current_region_admin, get_current_super_admin
from app.core.database import get_db
from app.core.limiter import limiter
from app.models import Region, User, UserRole
from app.schemas import StatsGlobalResponse, StatsSectorResponse
from app.services.stats import compute_global_stats, compute_sector_stats

router = APIRouter(prefix="/admin/stats", tags=["Statistiques"])


@router.get("/sector", response_model=StatsSectorResponse)
@limiter.limit("60/minute")
def get_sector_stats(
    request: Request,
    region_id: Optional[int] = Query(
        None,
        description="Région à consulter (Super Admin uniquement ; ignoré pour les admins de secteur)",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_region_admin),
):
    """
    Statistiques d'une région.

    - **Admin secteur** : scope **forcé** à `admin_region_id` (param `region_id` ignoré).
    - **Super Admin** : `region_id` **requis** en query param ; peut consulter n'importe quelle région.
    """
    if current_user.role == UserRole.SUPER_ADMIN:
        if region_id is None:
            raise HTTPException(
                status_code=400,
                detail="Paramètre region_id requis pour le Super Admin.",
            )
        region = db.query(Region).filter(Region.id == region_id).first()
        if not region:
            raise HTTPException(status_code=404, detail="Région introuvable.")
    else:
        region = (
            db.query(Region)
            .filter(Region.id == current_user.admin_region_id)
            .first()
        )
        if not region:
            raise HTTPException(
                status_code=404,
                detail="Région assignée introuvable.",
            )

    return compute_sector_stats(db, region)


@router.get("/global", response_model=StatsGlobalResponse)
@limiter.limit("60/minute")
def get_global_stats(
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin),
):
    """Statistiques globales de la plateforme (Super Admin uniquement)."""
    return compute_global_stats(db)