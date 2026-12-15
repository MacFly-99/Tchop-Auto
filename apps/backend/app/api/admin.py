from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.api.deps import get_current_super_admin
from app.core.database import get_db
from app.core.limiter import limiter
from app.models import User
from app.services.purge import run_purge

router = APIRouter(prefix="/admin", tags=["Administration"])


@router.post("/purge")
@limiter.limit("3/hour")
def trigger_purge(
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin),
):
    """
    Déclenche manuellement la purge des données soft-deleted plus anciennes
    que PURGE_RETENTION_DAYS (30 jours par défaut).

    - Réservé au Super Admin (403 sinon)
    - Rate limited : 3 purges/heure max
    - Loggé dans logs/app.log + retourne les statistiques
    """
    stats = run_purge(db, triggered_by=f"manual:{current_user.email}")
    return stats