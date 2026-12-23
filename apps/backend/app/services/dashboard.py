from sqlalchemy import case, func
from sqlalchemy.orm import Session

from app.models import CartItem, Part, PartImage, User


def compute_dashboard(db: Session, user: User) -> dict:
    user_id = user.id

    # ─── 1. KPI parts ──────────────────────────────────────────────
    active_condition = (Part.is_active == True) & (Part.deleted_at.is_(None))  # noqa: E712

    parts_row = (
        db.query(
            func.count(Part.id).label("total"),
            func.sum(case((active_condition, 1), else_=0)).label("active"),
            func.coalesce(
                func.sum(
                    case(
                        (active_condition, Part.price * Part.stock),
                        else_=0,
                    )
                ),
                0,
            ).label("stock_value"),
        )
        .filter(Part.seller_id == user_id, Part.deleted_at.is_(None))
        .one()
    )

    total_parts = int(parts_row.total or 0)
    active_parts = int(parts_row.active or 0)
    stock_value = float(parts_row.stock_value or 0)

    # ─── 2. KPI cart ───────────────────────────────────────────────
    cart_row = (
        db.query(
            func.coalesce(func.sum(CartItem.quantity), 0).label("qty"),
            func.coalesce(
                func.sum(CartItem.quantity * Part.price), 0
            ).label("amount"),
        )
        .join(Part, Part.id == CartItem.part_id)
        .filter(
            CartItem.user_id == user_id,
            Part.is_active == True,  # noqa: E712
            Part.deleted_at.is_(None),
        )
        .one()
    )

    cart_items_count = int(cart_row.qty or 0)
    cart_total_amount = float(cart_row.amount or 0)

    # ─── 3. 5 dernières annonces ───────────────────────────────────
    recent_parts = (
        db.query(Part)
        .filter(Part.seller_id == user_id, Part.deleted_at.is_(None))
        .order_by(Part.created_at.desc())
        .limit(5)
        .all()
    )

    # ─── 4. Images primaires en batch (anti N+1) ───────────────────
    part_ids = [p.id for p in recent_parts]
    primary_by_part: dict[int, str] = {}
    if part_ids:
        images = (
            db.query(PartImage)
            .filter(PartImage.part_id.in_(part_ids))
            .all()
        )
        for img in images:
            existing = primary_by_part.get(img.part_id)
            if existing is None or img.is_primary:
                primary_by_part[img.part_id] = (
                    f"/uploads/parts/{img.part_id}/{img.filename}"
                )

    recent_parts_payload = [
        {
            "id": p.id,
            "title": p.title,
            "slug": p.slug,
            "price": float(p.price),
            "is_active": p.is_active,
            "created_at": p.created_at,
            "primary_image_url": primary_by_part.get(p.id),
        }
        for p in recent_parts
    ]

    return {
        "user_id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "region": user.region,
        "member_since": user.created_at,
        "total_parts": total_parts,
        "active_parts": active_parts,
        "cart_items_count": cart_items_count,
        "cart_total_amount": round(cart_total_amount, 2),
        "stock_value": round(stock_value, 2),
        "recent_parts": recent_parts_payload,
    }