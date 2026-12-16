import unicodedata
from typing import List

from sqlalchemy.orm import Session

from app.models import Part


def normalize_region_name(name: str) -> str:
    """
    Normalise un nom de région pour comparaison robuste :
    suppression des accents + lowercase + trim.
    (func.lower() sur SQLite est ASCII-only et ne gère pas les accents.)
    """
    n = unicodedata.normalize("NFKD", name)
    return "".join(c for c in n if not unicodedata.combining(c)).lower().strip()


def get_matching_region_values(db: Session, region_name: str) -> List[str]:
    """
    Retourne les valeurs distinctes de `Part.region` en base qui correspondent
    à `region_name` (insensible aux accents et à la casse).

    `Part.region` est une string libre (pas FK vers Region) → on matche
    par valeurs, avec normalisation côté Python.
    """
    target = normalize_region_name(region_name)
    rows = db.query(Part.region).distinct().all()
    return [
        v[0]
        for v in rows
        if v[0] and normalize_region_name(v[0]) == target
    ]