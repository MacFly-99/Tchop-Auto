from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timezone

from app.core.database import get_db
from app.core.security import get_password_hash, verify_password
from app.models import Part, Region, User, UserRole
from app.schemas import (
    UserResponse, UserCreate, UserUpdate, UserRoleUpdate,
    UserAdminRegionUpdate, PasswordChange, PasswordReset, AccountDelete,
)
from app.api.deps import get_current_admin, get_current_super_admin, get_current_user

router = APIRouter(prefix="/users", tags=["Utilisateurs"])

ROLE_HIERARCHY = {UserRole.USER: 1, UserRole.ADMIN: 2, UserRole.SUPER_ADMIN: 3}


# ============================================================
# Helpers
# ============================================================

def _check_email_unique(
    db: Session, email: str, exclude_id: int | None = None
) -> None:
    query = db.query(User).filter(User.email == email)
    if exclude_id is not None:
        query = query.filter(User.id != exclude_id)
    if query.first():
        raise HTTPException(status_code=400, detail="Cet email est déjà utilisé.")


def _validate_region_exists(db: Session, region_id: int) -> Region:
    region = db.query(Region).filter(Region.id == region_id).first()
    if not region:
        raise HTTPException(status_code=404, detail="Région introuvable.")
    return region


def _apply_user_update(
    user: User, user_in: UserUpdate, db: Session
) -> bool:
    """
    Applique les changements. Retourne True si l'utilisateur a été
    auto-rétrogradé (changement de région sur un admin).
    """
    was_demoted = False

    if user_in.email and user_in.email != user.email:
        _check_email_unique(db, user_in.email, exclude_id=user.id)
        user.email = user_in.email
    if user_in.full_name is not None:
        user.full_name = user_in.full_name
    if user_in.address is not None:
        user.address = user_in.address
    if user_in.postal_code is not None:
        user.postal_code = user_in.postal_code
    if user_in.city is not None:
        user.city = user_in.city
    if user_in.country is not None:
        user.country = user_in.country

    if user_in.region_id is not None:
        _validate_region_exists(db, user_in.region_id)
        region_changed = user_in.region_id != user.region_id
        if region_changed:
            # AUTO-RÉTROGRADATION : si l'utilisateur est admin d'une région
            # et change pour une autre, il perd immédiatement son statut admin.
            if (
                user.role == UserRole.ADMIN
                and user.admin_region_id is not None
                and user.admin_region_id != user_in.region_id
            ):
                user.admin_region_id = None
                user.role = UserRole.USER
                was_demoted = True
            user.region_id = user_in.region_id

    return was_demoted


def _ensure_admin_scope(current_user: User, target: User) -> None:
    """
    Un admin secteur ne peut agir que sur des utilisateurs de SA région.
    No-op pour le Super Admin.
    """
    if current_user.role != UserRole.ADMIN:
        return
    if current_user.admin_region_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Aucune région assignée à ce compte admin.",
        )
    if target.region_id != current_user.admin_region_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous ne pouvez agir que sur les utilisateurs de votre région.",
        )


def _soft_delete_user_and_parts(db: Session, user: User) -> None:
    """Cascade RGPD : désactive aussi ses annonces."""
    now = datetime.now(timezone.utc)
    user.is_active = False
    user.deleted_at = now

    db.query(Part).filter(
        Part.seller_id == user.id,
        Part.deleted_at.is_(None),
    ).update(
        {"is_active": False, "deleted_at": now},
        synchronize_session=False,
    )


# ==========================================================
# ROUTES "ME" (Self-service)
# ==========================================================

@router.put("/me", response_model=UserResponse)
def update_my_profile(
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _apply_user_update(current_user, user_in, db)
    db.commit()
    db.refresh(current_user)
    return current_user


@router.put("/me/password", status_code=status.HTTP_204_NO_CONTENT)
def change_my_password(
    password_in: PasswordChange,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not verify_password(
        password_in.current_password, current_user.hashed_password
    ):
        raise HTTPException(status_code=400, detail="Mot de passe actuel incorrect.")
    current_user.hashed_password = get_password_hash(password_in.new_password)
    db.commit()


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
def delete_my_account(
    delete_in: AccountDelete,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role == UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=403,
            detail="Le Super Admin ne peut pas supprimer son propre compte.",
        )
    if not verify_password(delete_in.password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Mot de passe incorrect.")

    _soft_delete_user_and_parts(db, current_user)
    db.commit()


# ==========================================================
# ROUTES ADMIN
# ==========================================================

@router.get("/", response_model=List[UserResponse])
def get_all_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
    region_id: Optional[int] = Query(
        None,
        description="Filtre par région (Super Admin uniquement ; ignoré pour admin secteur)",
    ),
):
    """
    - Admin secteur : restreint à sa région **+ le Super Admin** (lecture seule).
    - Super Admin : tous les users, avec filtre optionnel `?region_id=`.
    """
    query = db.query(User).filter(User.deleted_at == None)

    if current_user.role == UserRole.ADMIN:
        if current_user.admin_region_id is None:
            return []
        query = query.filter(
            or_(
                User.region_id == current_user.admin_region_id,
                User.role == UserRole.SUPER_ADMIN,
            )
        )
    elif region_id is not None:
        query = query.filter(User.region_id == region_id)

    return query.all()


@router.post(
    "/", response_model=UserResponse, status_code=status.HTTP_201_CREATED
)
def create_user(
    user_in: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    """
    Création d'un utilisateur (rôle USER uniquement — la promotion admin passe
    par /admin-region).
    """
    _check_email_unique(db, user_in.email)

    # Détermination de la région
    if current_user.role == UserRole.ADMIN:
        if current_user.admin_region_id is None:
            raise HTTPException(
                status_code=403,
                detail="Aucune région assignée à ce compte admin.",
            )
        target_region_id: int = current_user.admin_region_id
    else:  # SUPER_ADMIN
        if user_in.region_id is None:
            raise HTTPException(
                status_code=400,
                detail="Super Admin : region_id requis pour créer un utilisateur.",
            )
        _validate_region_exists(db, user_in.region_id)
        target_region_id = user_in.region_id

    new_user = User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=get_password_hash(user_in.password),
        role=UserRole.USER,  # Toujours USER à la création — promotion via /admin-region
        is_active=True,
        region_id=target_region_id,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    if current_user.role != UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seul le Super Admin peut modifier les informations des utilisateurs.",
        )

    user = db.query(User).filter(
        User.id == user_id, User.deleted_at == None
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé.")

    if user.role == UserRole.SUPER_ADMIN and user.id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Seul le Super Admin peut modifier son propre compte.",
        )

    if (
        user.id != current_user.id
        and ROLE_HIERARCHY[user.role] >= ROLE_HIERARCHY[current_user.role]
    ):
        raise HTTPException(
            status_code=403, detail="Action non autorisée sur cet utilisateur."
        )

    _apply_user_update(user, user_in, db)
    db.commit()
    db.refresh(user)
    return user


@router.put("/{user_id}/role", response_model=UserResponse)
def update_user_role(
    user_id: int,
    role_in: UserRoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin),
):
    user = db.query(User).filter(
        User.id == user_id, User.deleted_at == None
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé.")
    if user.id == current_user.id:
        raise HTTPException(
            status_code=400, detail="Vous ne pouvez pas modifier votre propre rôle."
        )
    if user.role == UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=403, detail="Impossible de modifier le rôle d'un Super Admin."
        )

    if role_in.role == UserRole.ADMIN:
        raise HTTPException(
            status_code=400,
            detail="Utilisez PUT /users/{id}/admin-region pour promouvoir un administrateur (région requise).",
        )

    if role_in.role == UserRole.USER and user.admin_region_id is not None:
        user.admin_region_id = None
    if role_in.role == UserRole.SUPER_ADMIN:
        user.admin_region_id = None

    user.role = role_in.role
    db.commit()
    db.refresh(user)
    return user


@router.put("/{user_id}/admin-region", response_model=UserResponse)
def assign_admin_region(
    user_id: int,
    body: UserAdminRegionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin),
):
    user = db.query(User).filter(
        User.id == user_id, User.deleted_at == None
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé.")
    if user.id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="Vous ne pouvez pas vous assigner une région à vous-même.",
        )
    if user.role == UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=403,
            detail="Impossible d'assigner une région à un Super Admin.",
        )

    region = _validate_region_exists(db, body.region_id)

    if user.region_id != region.id:
        raise HTTPException(
            status_code=400,
            detail=(
                f"L'admin doit résider dans la région assignée ({region.name}). "
                "Renseignez d'abord sa région de résidence."
            ),
        )

    existing_admin = (
        db.query(User)
        .filter(
            User.admin_region_id == region.id,
            User.id != user.id,
            User.deleted_at == None,
        )
        .first()
    )
    if existing_admin:
        raise HTTPException(
            status_code=409,
            detail=f"La région {region.name} est déjà assignée à {existing_admin.email}.",
        )

    user.role = UserRole.ADMIN
    user.admin_region_id = region.id
    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}/admin-region", response_model=UserResponse)
def unassign_admin_region(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin),
):
    user = db.query(User).filter(
        User.id == user_id, User.deleted_at == None
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé.")
    if user.admin_region_id is None:
        raise HTTPException(
            status_code=400,
            detail="Cet utilisateur n'est admin d'aucune région.",
        )

    user.admin_region_id = None
    user.role = UserRole.USER
    db.commit()
    db.refresh(user)
    return user


@router.put("/{user_id}/reset-password", status_code=status.HTTP_204_NO_CONTENT)
def admin_reset_password(
    user_id: int,
    reset_in: PasswordReset,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin),
):
    user = db.query(User).filter(
        User.id == user_id, User.deleted_at == None
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé.")

    if user.role == UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=403,
            detail="Le mot de passe du Super Admin doit être changé depuis les paramètres.",
        )

    if ROLE_HIERARCHY[user.role] >= ROLE_HIERARCHY[current_user.role]:
        raise HTTPException(
            status_code=403, detail="Action non autorisée sur cet utilisateur."
        )

    _ensure_admin_scope(current_user, user)

    user.hashed_password = get_password_hash(reset_in.new_password)
    db.commit()


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_super_admin),
):
    """Soft delete d'un utilisateur. Réservé au Super Admin."""
    user = db.query(User).filter(
        User.id == user_id, User.deleted_at == None
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé.")
    if user.role == UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=403, detail="Impossible de supprimer un Super Admin."
        )
    if ROLE_HIERARCHY[user.role] >= ROLE_HIERARCHY[current_user.role]:
        raise HTTPException(
            status_code=403, detail="Action non autorisée sur cet utilisateur."
        )

    _soft_delete_user_and_parts(db, user)
    db.commit()