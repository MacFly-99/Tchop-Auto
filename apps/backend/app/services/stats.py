import unicodedata
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
from typing import Optional, List

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models import Category, Part, Region, User

PARIS_TZ = ZoneInfo("Europe/Paris")


# ============================================================
# Helpers timezone / bornes de périodes
# ============================================================

def _naive_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt
    return dt.astimezone(timezone.utc).replace(tzinfo=None)


def rolling_24h_start() -> datetime:
    return _naive_utc(datetime.now(timezone.utc) - timedelta(hours=24))


def last_week_bounds() -> tuple[datetime, datetime]:
    """Semaine précédente calendaire (lundi 00:00 → dimanche 23:59:59.999999), Europe/Paris."""
    now_paris = datetime.now(PARIS_TZ)
    monday_this_week = (
        now_paris.replace(hour=0, minute=0, second=0, microsecond=0)
        - timedelta(days=now_paris.weekday())
    )
    last_monday = monday_this_week - timedelta(days=7)
    last_sunday = last_monday + timedelta(days=6)
    end = last_sunday.replace(hour=23, minute=59, second=59, microsecond=999999)
    return _naive_utc(last_monday), _naive_utc(end)


def last_month_bounds() -> tuple[datetime, datetime]:
    """Mois précédent calendaire (1er 00:00 → dernier jour 23:59:59.999999), Europe/Paris."""
    now_paris = datetime.now(PARIS_TZ)
    first_this_month = now_paris.replace(
        day=1, hour=0, minute=0, second=0, microsecond=0
    )
    last_month_end = first_this_month - timedelta(seconds=1)
    last_month_start = last_month_end.replace(
        day=1, hour=0, minute=0, second=0, microsecond=0
    )
    return _naive_utc(last_month_start), _naive_utc(last_month_end)


# ============================================================
# Normalisation région (accents + casse)
# ============================================================

def _normalize_region(name: str) -> str:
    """Supprime accents + lowercase pour comparaison robuste."""
    n = unicodedata.normalize("NFKD", name)
    return "".join(c for c in n if not unicodedata.combining(c)).lower().strip()


def _region_values(db: Session, region_name: str) -> List[str]:
    """
    Retourne les valeurs distinctes de Part.region en base qui matchent
    region_name (insensible aux accents et à la casse).
    """
    target = _normalize_region(region_name)
    rows = db.query(Part.region).distinct().all()
    return [
        v[0] for v in rows if v[0] and _normalize_region(v[0]) == target
    ]


def _apply_region_filter(q, region_filter_values: Optional[List[str]]):
    """
    Applique le filtre région sur une query.

    - region_filter_values is None  → pas de filtre (toutes régions)
    - region_filter_values == []    → région sans aucune pièce, force 0 résultat
    - region_filter_values == [...] → filtre sur ces valeurs exactes
    """
    if region_filter_values is None:
        return q
    if not region_filter_values:
        return q.filter(Part.id == -1)  # impossible → 0 résultat
    return q.filter(Part.region.in_(region_filter_values))


# ============================================================
# Compteurs
# ============================================================

def _count_users(
    db: Session,
    *,
    region_id: Optional[int] = None,
    start: Optional[datetime] = None,
    end: Optional[datetime] = None,
    only_not_deleted: bool = True,
) -> int:
    q = db.query(func.count(User.id))
    if only_not_deleted:
        q = q.filter(User.deleted_at.is_(None))
    if region_id is not None:
        q = q.filter(User.region_id == region_id)
    if start is not None:
        q = q.filter(User.created_at >= start)
    if end is not None:
        q = q.filter(User.created_at <= end)
    return int(q.scalar() or 0)


def _count_parts(
    db: Session,
    *,
    region_filter_values: Optional[List[str]] = None,
    start: Optional[datetime] = None,
    end: Optional[datetime] = None,
    only_not_deleted: bool = True,
    only_active: bool = False,
) -> int:
    q = db.query(func.count(Part.id))
    if only_not_deleted:
        q = q.filter(Part.deleted_at.is_(None))
    if only_active:
        q = q.filter(Part.is_active == True)  # noqa: E712
    q = _apply_region_filter(q, region_filter_values)
    if start is not None:
        q = q.filter(Part.created_at >= start)
    if end is not None:
        q = q.filter(Part.created_at <= end)
    return int(q.scalar() or 0)


# ============================================================
# Breakdowns
# ============================================================

def _condition_breakdown(
    db: Session, *, region_filter_values: Optional[List[str]] = None
) -> list[dict]:
    q = db.query(Part.condition, func.count(Part.id)).filter(
        Part.deleted_at.is_(None)
    )
    q = _apply_region_filter(q, region_filter_values)
    rows = q.group_by(Part.condition).all()
    return [
        {
            "condition": c.value if hasattr(c, "value") else str(c),
            "count": int(cnt),
        }
        for c, cnt in rows
    ]


def _category_breakdown(
    db: Session, *, region_filter_values: Optional[List[str]] = None
) -> list[dict]:
    q = (
        db.query(Category.id, Category.name, func.count(Part.id))
        .join(Part, Part.category_id == Category.id)
        .filter(Part.deleted_at.is_(None))
    )
    q = _apply_region_filter(q, region_filter_values)
    rows = q.group_by(Category.id, Category.name).all()
    return [
        {
            "category_id": int(cid),
            "category_name": name,
            "count": int(cnt),
        }
        for cid, name, cnt in rows
    ]


def _top_regions(db: Session, limit: int = 5) -> list[dict]:
    """
    Top N régions par nombre de pièces.
    Agrégation par nom normalisé pour gérer les variantes de casse/accents.
    """
    valid_regions = db.query(Region).all()
    valid_by_norm = {_normalize_region(r.name): r.name for r in valid_regions}

    rows = (
        db.query(Part.region, func.count(Part.id))
        .filter(Part.deleted_at.is_(None))
        .group_by(Part.region)
        .all()
    )

    counts_by_canonical: dict[str, int] = {}
    for region_value, cnt in rows:
        if not region_value:
            continue
        norm = _normalize_region(region_value)
        canonical = valid_by_norm.get(norm)
        if canonical:
            counts_by_canonical[canonical] = (
                counts_by_canonical.get(canonical, 0) + int(cnt)
            )

    top = sorted(
        counts_by_canonical.items(), key=lambda x: x[1], reverse=True
    )[:limit]
    return [{"region_name": name, "count": cnt} for name, cnt in top]


def _region_coverage(db: Session) -> list[dict]:
    """Les 13 régions avec admin assigné + compteur pièces actives."""
    regions = db.query(Region).order_by(Region.name.asc()).all()

    admins = (
        db.query(User)
        .filter(
            User.admin_region_id.isnot(None),
            User.deleted_at.is_(None),
        )
        .all()
    )
    admins_by_region_id = {a.admin_region_id: a for a in admins}

    parts_raw = (
        db.query(Part.region, func.count(Part.id))
        .filter(
            Part.deleted_at.is_(None),
            Part.is_active == True,  # noqa: E712
        )
        .group_by(Part.region)
        .all()
    )
    counts_by_norm: dict[str, int] = {}
    for rv, cnt in parts_raw:
        if not rv:
            continue
        counts_by_norm[_normalize_region(rv)] = counts_by_norm.get(
            _normalize_region(rv), 0
        ) + int(cnt)

    result = []
    for r in regions:
        admin = admins_by_region_id.get(r.id)
        result.append(
            {
                "region_id": r.id,
                "region_name": r.name,
                "admin": (
                    {
                        "id": admin.id,
                        "full_name": admin.full_name,
                        "email": admin.email,
                    }
                    if admin
                    else None
                ),
                "parts_count": counts_by_norm.get(_normalize_region(r.name), 0),
            }
        )
    return result


# ============================================================
# Computations
# ============================================================

def _period_block(
    db: Session,
    *,
    region_id: Optional[int],
    region_filter_values: Optional[List[str]],
    start: datetime,
    end: datetime,
) -> dict:
    return {
        "start": start,
        "end": end,
        "new_users": _count_users(
            db,
            region_id=region_id,
            start=start,
            end=end,
            only_not_deleted=False,
        ),
        "new_parts": _count_parts(
            db,
            region_filter_values=region_filter_values,
            start=start,
            end=end,
            only_not_deleted=False,
        ),
        "transactions_count": None,
    }


def compute_sector_stats(db: Session, region: Region) -> dict:
    region_filter_values = _region_values(db, region.name)

    now_naive_utc = _naive_utc(datetime.now(timezone.utc))
    h24_start = rolling_24h_start()
    week_start, week_end = last_week_bounds()
    month_start, month_end = last_month_bounds()

    return {
        "region": region,
        "total_users": _count_users(db, region_id=region.id),
        "total_parts": _count_parts(
            db, region_filter_values=region_filter_values
        ),
        "transactions_count": None,
        "last_24h": _period_block(
            db,
            region_id=region.id,
            region_filter_values=region_filter_values,
            start=h24_start,
            end=now_naive_utc,
        ),
        "last_week": _period_block(
            db,
            region_id=region.id,
            region_filter_values=region_filter_values,
            start=week_start,
            end=week_end,
        ),
        "last_month": _period_block(
            db,
            region_id=region.id,
            region_filter_values=region_filter_values,
            start=month_start,
            end=month_end,
        ),
        "by_condition": _condition_breakdown(
            db, region_filter_values=region_filter_values
        ),
        "by_category": _category_breakdown(
            db, region_filter_values=region_filter_values
        ),
    }


def compute_global_stats(db: Session) -> dict:
    now_naive_utc = _naive_utc(datetime.now(timezone.utc))
    h24_start = rolling_24h_start()
    week_start, week_end = last_week_bounds()
    month_start, month_end = last_month_bounds()

    return {
        "total_users": _count_users(db),
        "total_parts": _count_parts(db),
        "transactions_count": None,
        "last_24h": _period_block(
            db,
            region_id=None,
            region_filter_values=None,
            start=h24_start,
            end=now_naive_utc,
        ),
        "last_week": _period_block(
            db,
            region_id=None,
            region_filter_values=None,
            start=week_start,
            end=week_end,
        ),
        "last_month": _period_block(
            db,
            region_id=None,
            region_filter_values=None,
            start=month_start,
            end=month_end,
        ),
        "by_condition": _condition_breakdown(db),
        "by_category": _category_breakdown(db),
        "top_regions": _top_regions(db, limit=5),
        "region_coverage": _region_coverage(db),
    }