from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.limiter import limiter
from app.models import User
from app.schemas import DashboardResponse
from app.services.dashboard import compute_dashboard

router = APIRouter(tags=["Dashboard"])


@router.get("/dashboard", response_model=DashboardResponse)
@limiter.limit("60/minute")
def get_dashboard(
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Agrégation complète du dashboard utilisateur (commun à tous les rôles).
    Authentification requise. Rate limit 60/min (consultation).
    """
    return compute_dashboard(db, current_user)