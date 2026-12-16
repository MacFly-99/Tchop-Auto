from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.limiter import limiter
from app.models import CarModel, CartItem, Part, User
from app.schemas import (
    CartItemAdd,
    CartItemResponse,
    CartItemUpdate,
    CartResponse,
    PartResponse,
)

router = APIRouter(prefix="/cart", tags=["Panier"])

MAX_QTY = 99


def _cart_query(db: Session, user_id: int):
    return (
        db.query(CartItem)
        .options(
            joinedload(CartItem.part).joinedload(Part.category),
            joinedload(CartItem.part)
            .joinedload(Part.car_model)
            .joinedload(CarModel.brand),
            joinedload(CartItem.part).joinedload(Part.images),
        )
        .filter(CartItem.user_id == user_id)
    )


def _serialize(items) -> CartResponse:
    out = []
    total_items = 0
    total_amount = 0.0
    for it in items:
        price = float(it.part.price)
        subtotal = price * it.quantity
        out.append(
            CartItemResponse(
                id=it.id,
                quantity=it.quantity,
                unit_price=round(price, 2),
                subtotal=round(subtotal, 2),
                part=PartResponse.model_validate(it.part),
            )
        )
        total_items += it.quantity
        total_amount += subtotal
    return CartResponse(
        items=out,
        total_items=total_items,
        total_amount=round(total_amount, 2),
    )


def _load_cart(db: Session, user_id: int) -> CartResponse:
    """
    Charge le panier et retire automatiquement les lignes dont la pièce
    n'est plus disponible (soft-deleted ou désactivée).
    """
    items = _cart_query(db, user_id).order_by(CartItem.created_at.asc()).all()
    kept = []
    changed = False
    for it in items:
        p = it.part
        if p is None or not p.is_active or p.deleted_at is not None:
            db.delete(it)
            changed = True
        else:
            kept.append(it)
    if changed:
        db.commit()
    return _serialize(kept)


@router.get("/", response_model=CartResponse)
def get_cart(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _load_cart(db, current_user.id)


@router.post(
    "/items",
    response_model=CartResponse,
    status_code=status.HTTP_201_CREATED,
)
@limiter.limit("5/minute")
def add_cart_item(
    request: Request,
    body: CartItemAdd,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    part = (
        db.query(Part)
        .filter(
            Part.id == body.part_id,
            Part.is_active == True,
            Part.deleted_at.is_(None),
        )
        .first()
    )
    if not part:
        raise HTTPException(404, detail="Pièce introuvable ou indisponible.")
    if part.seller_id == current_user.id:
        raise HTTPException(
            400, detail="Vous ne pouvez pas acheter votre propre pièce."
        )
    if part.stock <= 0:
        raise HTTPException(400, detail="Cette pièce est en rupture de stock.")

    existing = (
        db.query(CartItem)
        .filter(
            CartItem.user_id == current_user.id,
            CartItem.part_id == part.id,
        )
        .first()
    )

    if existing:
        new_qty = existing.quantity + body.quantity
        if new_qty > MAX_QTY:
            raise HTTPException(
                400, detail=f"Quantité maximum autorisée : {MAX_QTY}."
            )
        if new_qty > part.stock:
            raise HTTPException(
                400, detail=f"Stock insuffisant (disponible : {part.stock})."
            )
        existing.quantity = new_qty
    else:
        if body.quantity > part.stock:
            raise HTTPException(
                400, detail=f"Stock insuffisant (disponible : {part.stock})."
            )
        db.add(
            CartItem(
                user_id=current_user.id,
                part_id=part.id,
                quantity=body.quantity,
            )
        )

    db.commit()
    return _load_cart(db, current_user.id)


@router.put("/items/{item_id}", response_model=CartResponse)
@limiter.limit("10/minute")
def update_cart_item(
    request: Request,
    item_id: int,
    body: CartItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = (
        db.query(CartItem)
        .filter(
            CartItem.id == item_id,
            CartItem.user_id == current_user.id,
        )
        .first()
    )
    if not item:
        raise HTTPException(404, detail="Article introuvable dans votre panier.")

    part = item.part
    if part is None or not part.is_active or part.deleted_at is not None:
        raise HTTPException(404, detail="Pièce indisponible.")

    if body.quantity > part.stock:
        raise HTTPException(
            400, detail=f"Stock insuffisant (disponible : {part.stock})."
        )

    item.quantity = body.quantity
    db.commit()
    return _load_cart(db, current_user.id)


@router.delete("/items/{item_id}", response_model=CartResponse)
@limiter.limit("10/minute")
def remove_cart_item(
    request: Request,
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = (
        db.query(CartItem)
        .filter(
            CartItem.id == item_id,
            CartItem.user_id == current_user.id,
        )
        .first()
    )
    if not item:
        raise HTTPException(404, detail="Article introuvable dans votre panier.")

    db.delete(item)
    db.commit()
    return _load_cart(db, current_user.id)


@router.delete("/", response_model=CartResponse)
@limiter.limit("3/minute")
def clear_cart(
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete(
        synchronize_session=False
    )
    db.commit()
    return _load_cart(db, current_user.id)