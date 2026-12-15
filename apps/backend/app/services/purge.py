import logging
from datetime import datetime, timedelta, timezone
from pathlib import Path

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models import Part, User

logger = logging.getLogger(__name__)


def _delete_part_files(part: Part) -> int:
    """Supprime tous les fichiers images d'une part sur disque. Retourne le nombre supprimé."""
    deleted = 0
    part_dir = Path(settings.UPLOAD_DIR) / "parts" / str(part.id)

    for image in part.images:
        file_path = part_dir / image.filename
        try:
            if file_path.exists():
                file_path.unlink()
                deleted += 1
        except OSError as e:
            logger.warning(f"Could not delete file {file_path}: {e}")

    # Supprime le dossier devenu vide
    try:
        if part_dir.exists() and not any(part_dir.iterdir()):
            part_dir.rmdir()
    except OSError:
        pass

    return deleted


def _purge_orphan_files(db: Session) -> int:
    """
    Supprime les dossiers uploads/parts/{id}/ orphelins (part inexistante en BDD).
    Filet de sécurité défensif : normalement rien à nettoyer.
    """
    deleted = 0
    parts_dir = Path(settings.UPLOAD_DIR) / "parts"
    if not parts_dir.exists():
        return 0

    for part_dir in parts_dir.iterdir():
        if not part_dir.is_dir():
            continue
        try:
            part_id = int(part_dir.name)
        except ValueError:
            continue

        if db.query(Part).filter(Part.id == part_id).first() is None:
            for f in part_dir.iterdir():
                try:
                    f.unlink()
                    deleted += 1
                except OSError:
                    pass
            try:
                part_dir.rmdir()
            except OSError:
                pass

    return deleted


def run_purge(db: Session, triggered_by: str = "scheduler") -> dict:
    """
    Purge définitive des données soft-deleted plus anciennes que
    settings.PURGE_RETENTION_DAYS.

    ORDRE :
    0. Pré-check léger (2 COUNT) → si rien à faire, on retourne immédiatement
    1. Users soft-deleted > cutoff → cascade parts + images + fichiers
    2. Parts soft-deleted > cutoff (user encore existant) → images + fichiers
    3. Fichiers orphelins sur disque (défensif, uniquement si étape 1 ou 2
       a réellement tourné, sinon inutile)

    Le pré-check utilise 2 COUNT indexés (rapides). Le gros du coût est
    l'ORM load des rows + suppression fichiers → on ne le déclenche QUE si
    nécessaire.

    NOTE PERF : à fort volume, ajouter un index sur `deleted_at` (users + parts)
    via migration Alembic accélérerait encore le COUNT.

    Retourne un dict de statistiques (utilisé par la route et le log).
    """
    cutoff = datetime.now(timezone.utc) - timedelta(
        days=settings.PURGE_RETENTION_DAYS
    )

    # --- PRÉ-CHECK : 2 COUNT légers pour savoir s'il y a quelque chose à faire ---
    pending_users = (
        db.query(User)
        .filter(User.deleted_at.isnot(None), User.deleted_at < cutoff)
        .count()
    )
    pending_parts = (
        db.query(Part)
        .filter(Part.deleted_at.isnot(None), Part.deleted_at < cutoff)
        .count()
    )

    if pending_users == 0 and pending_parts == 0:
        logger.info(
            "PURGE SKIPPED (nothing to purge) | triggered_by=%s | cutoff=%s",
            triggered_by,
            cutoff.isoformat(),
        )
        return {
            "triggered_by": triggered_by,
            "cutoff": cutoff.isoformat(),
            "retention_days": settings.PURGE_RETENTION_DAYS,
            "skipped": True,
            "users_purged": 0,
            "parts_purged": 0,
            "images_purged": 0,
            "files_purged": 0,
            "orphan_files_purged": 0,
        }

    # --- PURGE RÉELLE ---
    stats = {
        "triggered_by": triggered_by,
        "cutoff": cutoff.isoformat(),
        "retention_days": settings.PURGE_RETENTION_DAYS,
        "skipped": False,
        "users_purged": 0,
        "parts_purged": 0,
        "images_purged": 0,
        "files_purged": 0,
        "orphan_files_purged": 0,
    }

    purged_part_ids: set[int] = set()

    # 1. Users soft-deleted > cutoff
    old_users = (
        db.query(User)
        .filter(User.deleted_at.isnot(None), User.deleted_at < cutoff)
        .all()
    )
    for user in old_users:
        user_parts = db.query(Part).filter(Part.seller_id == user.id).all()
        for part in user_parts:
            stats["files_purged"] += _delete_part_files(part)
            stats["images_purged"] += len(part.images)
            purged_part_ids.add(part.id)
            db.delete(part)
            stats["parts_purged"] += 1
        db.delete(user)
        stats["users_purged"] += 1

    # 2. Parts soft-deleted > cutoff dont le user existe encore
    old_parts = (
        db.query(Part)
        .filter(
            Part.deleted_at.isnot(None),
            Part.deleted_at < cutoff,
            Part.seller_id.isnot(None),
        )
        .all()
    )
    for part in old_parts:
        if part.id in purged_part_ids:
            continue
        stats["files_purged"] += _delete_part_files(part)
        stats["images_purged"] += len(part.images)
        db.delete(part)
        stats["parts_purged"] += 1

    # 3. Fichiers orphelins (défensif) — uniquement si la purge a tourné
    stats["orphan_files_purged"] = _purge_orphan_files(db)

    db.commit()

    logger.info(
        "PURGE COMPLETED | triggered_by=%s | cutoff=%s | retention_days=%s | "
        "users=%d parts=%d images=%d files=%d orphan_files=%d",
        triggered_by,
        cutoff.isoformat(),
        settings.PURGE_RETENTION_DAYS,
        stats["users_purged"],
        stats["parts_purged"],
        stats["images_purged"],
        stats["files_purged"],
        stats["orphan_files_purged"],
    )

    return stats