import io
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

from fastapi import (
    APIRouter, Depends, File, HTTPException, Query,
    Request, UploadFile, status,
)
from PIL import Image as PILImage
from PIL import UnidentifiedImageError
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_admin, get_current_user
from app.core.config import settings
from app.core.database import get_db
from app.core.limiter import limiter
from app.models import CarModel, Category, Part, PartImage, Region, User, UserRole
from app.schemas import (
    PartAdminResponse, PartCreate, PartImageResponse,
    PartResponse, PartUpdate,
)
from app.services.region_matching import get_matching_region_values

# --- DURCISSEMENT ANTI DECOMPRESSION BOMB ---
PILImage.MAX_IMAGE_PIXELS = 50_000_000


router = APIRouter(prefix="/parts", tags=["Pièces"])


# --- Helpers ---

def _create_slug(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")


def _escape_like(value: str) -> str:
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def _ensure_part_owner(part: Part, user: User) -> None:
    if part.seller_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous ne pouvez modifier que vos propres annonces.",
        )


def _base_part_query(db: Session):
    return db.query(Part).options(
        joinedload(Part.category),
        joinedload(Part.car_model).joinedload(CarModel.brand),
        joinedload(Part.images),
    )


# ==========================
# LECTURE PUBLIQUE
# ==========================

@router.get("/", response_model=List[PartResponse])
def get_parts(
    db: Session = Depends(get_db),
    q: Optional[str] = Query(
        None, description="Recherche par mots-clés (titre + description)"
    ),
    brand_id: Optional[int] = Query(None),
    category_id: Optional[int] = Query(None),
    condition: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    city: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    zip_code: Optional[str] = Query(None),
    sort: Optional[str] = Query(
        None, description="newest (défaut) | price_asc | price_desc"
    ),
):
    query = _base_part_query(db).filter(
        Part.is_active == True,
        Part.deleted_at.is_(None),
    )

    if q:
        for word in q.strip().split():
            if not word:
                continue
            pattern = f"%{_escape_like(word)}%"
            query = query.filter(
                or_(
                    Part.title.ilike(pattern, escape="\\"),
                    Part.description.ilike(pattern, escape="\\"),
                )
            )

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
        query = query.filter(Part.zip_code.ilike(f"{zip_code}%"))

    if sort == "price_asc":
        query = query.order_by(Part.price.asc())
    elif sort == "price_desc":
        query = query.order_by(Part.price.desc())
    else:
        query = query.order_by(Part.created_at.desc())

    return query.all()


@router.get("/me", response_model=List[PartResponse])
def get_my_parts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        _base_part_query(db)
        .filter(
            Part.seller_id == current_user.id,
            Part.deleted_at.is_(None),
        )
        .order_by(Part.created_at.desc())
        .all()
    )


@router.get("/admin/all", response_model=List[PartAdminResponse])
def get_all_parts_admin(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
    region_id: Optional[int] = Query(
        None, description="Filtre région (Super Admin uniquement)"
    ),
):
    """
    Vue admin : toutes les annonces (y compris supprimées pour audit).
    - **Admin secteur** : restreint à sa région (scope forcé).
    - **Super Admin** : toutes les régions, avec filtre optionnel `?region_id=`.
    """
    query = db.query(Part).options(
        joinedload(Part.category),
        joinedload(Part.car_model).joinedload(CarModel.brand),
        joinedload(Part.images),
        joinedload(Part.seller),
    )

    effective_region_id: Optional[int] = None
    if current_user.role == UserRole.ADMIN:
        if current_user.admin_region_id is None:
            return []
        effective_region_id = current_user.admin_region_id
    elif region_id is not None:
        effective_region_id = region_id

    if effective_region_id is not None:
        region = db.query(Region).filter(Region.id == effective_region_id).first()
        if not region:
            return []
        matching_values = get_matching_region_values(db, region.name)
        if matching_values:
            query = query.filter(Part.region.in_(matching_values))
        else:
            query = query.filter(Part.id == -1)  # aucun match → 0 résultat

    return query.order_by(Part.created_at.desc()).all()


@router.get("/slug/{slug}", response_model=PartResponse)
def get_part_by_slug(slug: str, db: Session = Depends(get_db)):
    part = (
        _base_part_query(db)
        .filter(
            Part.slug == slug,
            Part.is_active == True,
            Part.deleted_at.is_(None),
        )
        .first()
    )
    if not part:
        raise HTTPException(status_code=404, detail="Pièce introuvable.")
    return part


@router.get("/{part_id}", response_model=PartResponse)
def get_part(part_id: int, db: Session = Depends(get_db)):
    part = (
        _base_part_query(db)
        .filter(
            Part.id == part_id,
            Part.is_active == True,
            Part.deleted_at.is_(None),
        )
        .first()
    )
    if not part:
        raise HTTPException(status_code=404, detail="Pièce introuvable.")
    return part


# ==========================
# CRÉATION / MISE À JOUR / SUPPRESSION
# ==========================

@router.post("/", response_model=PartResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def create_part(
    request: Request,
    part_in: PartCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not db.query(Category).filter(Category.id == part_in.category_id).first():
        raise HTTPException(404, detail="Catégorie introuvable.")
    if not db.query(CarModel).filter(CarModel.id == part_in.car_model_id).first():
        raise HTTPException(404, detail="Modèle de voiture introuvable.")

    new_part = Part(
        **part_in.model_dump(),
        slug=_create_slug(part_in.title),
        seller_id=current_user.id,
        is_active=True,
    )
    db.add(new_part)
    db.commit()
    db.refresh(new_part)

    return _base_part_query(db).filter(Part.id == new_part.id).first()


@router.put("/{part_id}", response_model=PartResponse)
def update_part(
    part_id: int,
    part_in: PartUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    part = db.query(Part).filter(
        Part.id == part_id, Part.deleted_at.is_(None)
    ).first()
    if not part:
        raise HTTPException(404, detail="Pièce introuvable.")

    _ensure_part_owner(part, current_user)

    if part_in.category_id is not None:
        if not db.query(Category).filter(Category.id == part_in.category_id).first():
            raise HTTPException(404, detail="Catégorie introuvable.")
    if part_in.car_model_id is not None:
        if not db.query(CarModel).filter(CarModel.id == part_in.car_model_id).first():
            raise HTTPException(404, detail="Modèle de voiture introuvable.")

    update_data = part_in.model_dump(exclude_unset=True)
    if "title" in update_data:
        part.slug = _create_slug(update_data["title"])

    for field, value in update_data.items():
        setattr(part, field, value)

    db.commit()
    db.refresh(part)

    return _base_part_query(db).filter(Part.id == part.id).first()


@router.delete("/{part_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_part(
    part_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    part = db.query(Part).filter(
        Part.id == part_id, Part.deleted_at.is_(None)
    ).first()
    if not part:
        raise HTTPException(404, detail="Pièce introuvable.")

    _ensure_part_owner(part, current_user)

    part.is_active = False
    part.deleted_at = datetime.now(timezone.utc)
    db.commit()


# ==========================
# IMAGES
# ==========================

@router.post(
    "/{part_id}/images",
    response_model=PartImageResponse,
    status_code=status.HTTP_201_CREATED,
)
@limiter.limit("20/minute")
async def upload_part_image(
    request: Request,
    part_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    part = db.query(Part).filter(
        Part.id == part_id, Part.deleted_at.is_(None)
    ).first()
    if not part:
        raise HTTPException(404, detail="Pièce introuvable.")

    _ensure_part_owner(part, current_user)

    existing_count = (
        db.query(PartImage).filter(PartImage.part_id == part_id).count()
    )
    if existing_count >= settings.MAX_IMAGES_PER_PART:
        raise HTTPException(
            400,
            detail=f"Maximum {settings.MAX_IMAGES_PER_PART} images par annonce.",
        )

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(400, detail="Fichier vide.")
    if len(content) > settings.MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(
            413,
            detail=f"Image trop volumineuse (max {settings.MAX_IMAGE_SIZE_BYTES // (1024 * 1024)} Mo).",
        )

    try:
        img = PILImage.open(io.BytesIO(content))
        img.verify()
        img = PILImage.open(io.BytesIO(content))
        if img.mode in ("RGBA", "LA", "P"):
            img = img.convert("RGB")
        img.thumbnail((1920, 1920), PILImage.Resampling.LANCZOS)
    except PILImage.DecompressionBombError:
        raise HTTPException(
            400, detail="Image trop grande (résolution excessive)."
        )
    except UnidentifiedImageError:
        raise HTTPException(400, detail="Fichier image invalide.")
    except Exception:
        raise HTTPException(400, detail="Fichier image invalide.")

    filename = f"{uuid.uuid4()}.webp"
    dir_path = Path(settings.UPLOAD_DIR) / "parts" / str(part_id)
    dir_path.mkdir(parents=True, exist_ok=True)
    file_path = dir_path / filename

    img.save(file_path, "WEBP", quality=85, optimize=True)

    image = PartImage(
        part_id=part_id,
        filename=filename,
        original_name=file.filename or "image",
        size_bytes=file_path.stat().st_size,
        is_primary=(existing_count == 0),
    )
    db.add(image)
    db.commit()
    db.refresh(image)
    return image


@router.delete(
    "/{part_id}/images/{image_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_part_image(
    part_id: int,
    image_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    part = db.query(Part).filter(
        Part.id == part_id, Part.deleted_at.is_(None)
    ).first()
    if not part:
        raise HTTPException(404, detail="Pièce introuvable.")

    _ensure_part_owner(part, current_user)

    image = db.query(PartImage).filter(
        PartImage.id == image_id, PartImage.part_id == part_id
    ).first()
    if not image:
        raise HTTPException(404, detail="Image introuvable.")

    file_path = Path(settings.UPLOAD_DIR) / "parts" / str(part_id) / image.filename
    try:
        if file_path.exists():
            file_path.unlink()
    except OSError:
        pass

    db.delete(image)
    db.commit()