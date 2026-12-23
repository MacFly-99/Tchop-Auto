from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import or_, and_, func
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.limiter import limiter
from app.models import Conversation, Message, Part, PartImage, User
from app.schemas import (
    ConversationCreate,
    ConversationDetailResponse,
    ConversationLastMessage,
    ConversationListItem,
    ConversationListResponse,
    ConversationParticipant,
    ConversationPartSummary,
    MessageCreate,
    MessageResponse,
    UnreadCountResponse,
)

router = APIRouter(prefix="/conversations", tags=["Messagerie"])

MESSAGES_PAGE_SIZE = 50


# ============================================================
# Helpers
# ============================================================

def _part_primary_image(db: Session, part_id: int) -> Optional[str]:
    """Retourne le chemin relatif de l'image primaire d'une pièce (ou None)."""
    imgs = db.query(PartImage).filter(PartImage.part_id == part_id).all()
    if not imgs:
        return None
    primary = next((i for i in imgs if i.is_primary), imgs[0])
    return f"/uploads/parts/{part_id}/{primary.filename}"


def _serialize_part_summary(db: Session, part: Optional[Part]) -> Optional[ConversationPartSummary]:
    if part is None:
        return None
    return ConversationPartSummary(
        id=part.id,
        title=part.title,
        slug=part.slug,
        price=float(part.price),
        is_active=part.is_active,
        primary_image_url=_part_primary_image(db, part.id),
    )


def _serialize_participant(user: User) -> ConversationParticipant:
    return ConversationParticipant(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        region=user.region,
    )


def _other_user(conv: Conversation, me: User) -> User:
    return conv.seller if conv.buyer_id == me.id else conv.buyer


def _get_conversation_for_user(
    db: Session, conversation_id: int, user: User
) -> Conversation:
    """
    Charge une conversation accessible par l'utilisateur.
    - 404 si elle n'existe pas
    - 404 si elle ne le concerne pas (pas de 403, pour ne pas révéler l'existence)
    - 404 si elle est soft-deleted pour sa vue (buyer ou seller)
    """
    conv = (
        db.query(Conversation)
        .options(
            joinedload(Conversation.buyer),
            joinedload(Conversation.seller),
            joinedload(Conversation.part),
        )
        .filter(Conversation.id == conversation_id)
        .first()
    )
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation introuvable.")

    if conv.buyer_id == user.id:
        if conv.deleted_by_buyer_at is not None:
            raise HTTPException(status_code=404, detail="Conversation introuvable.")
    elif conv.seller_id == user.id:
        if conv.deleted_by_seller_at is not None:
            raise HTTPException(status_code=404, detail="Conversation introuvable.")
    else:
        # L'utilisateur n'est ni buyer ni seller → on simule un 404
        raise HTTPException(status_code=404, detail="Conversation introuvable.")

    return conv


def _serialize_message(msg: Message, me_id: int) -> MessageResponse:
    return MessageResponse(
        id=msg.id,
        conversation_id=msg.conversation_id,
        sender_id=msg.sender_id,
        content=msg.content,
        read_at=msg.read_at,
        created_at=msg.created_at,
        is_mine=(msg.sender_id == me_id),
    )


# ============================================================
# GET /conversations/unread-count  — DOIT être avant /{id}
# ============================================================

@router.get("/unread-count", response_model=UnreadCountResponse)
def get_unread_count(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Nombre de conversations contenant au moins un message non lu
    (reçu par l'utilisateur connecté, non soft-deleted pour lui).
    """
    my_id = current_user.id

    # Sous-requête : conversations où je suis participant actif (non supprimées pour moi)
    conv_filter = or_(
        and_(Conversation.buyer_id == my_id, Conversation.deleted_by_buyer_at.is_(None)),
        and_(Conversation.seller_id == my_id, Conversation.deleted_by_seller_at.is_(None)),
    )

    # Conversation IDs avec au moins un message non lu reçu
    unread_conv_ids = (
        db.query(Message.conversation_id)
        .join(Conversation, Conversation.id == Message.conversation_id)
        .filter(
            conv_filter,
            Message.sender_id != my_id,  # reçu (pas envoyé par moi)
            Message.read_at.is_(None),
        )
        .distinct()
        .subquery()
    )

    total = db.query(func.count()).select_from(unread_conv_ids).scalar() or 0
    return UnreadCountResponse(total_unread=int(total))


# ============================================================
# GET /conversations — Liste des conversations
# ============================================================

@router.get("/", response_model=ConversationListResponse)
def list_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Liste mes conversations triées par activité récente (last_message_at DESC).
    Inclut : autre participant, pièce résumée, dernier message, compteur unread.
    """
    my_id = current_user.id

    conv_filter = or_(
        and_(Conversation.buyer_id == my_id, Conversation.deleted_by_buyer_at.is_(None)),
        and_(Conversation.seller_id == my_id, Conversation.deleted_by_seller_at.is_(None)),
    )

    conversations = (
        db.query(Conversation)
        .options(
            joinedload(Conversation.buyer),
            joinedload(Conversation.seller),
            joinedload(Conversation.part),
        )
        .filter(conv_filter)
        .order_by(Conversation.last_message_at.desc())
        .all()
    )

    items: List[ConversationListItem] = []
    total_unread = 0

    for conv in conversations:
        other = _other_user(conv, current_user)

        # Si l'autre user a été soft-deleted → on masque la conversation
        if other.deleted_at is not None:
            continue

        # Dernier message de la conversation
        last_msg = (
            db.query(Message)
            .filter(Message.conversation_id == conv.id)
            .order_by(Message.created_at.desc())
            .first()
        )

        # Compteur unread (messages reçus non lus dans cette conv)
        unread_count = (
            db.query(func.count(Message.id))
            .filter(
                Message.conversation_id == conv.id,
                Message.sender_id != my_id,
                Message.read_at.is_(None),
            )
            .scalar()
            or 0
        )

        if unread_count > 0:
            total_unread += 1  # On compte les conversations, pas les messages

        items.append(
            ConversationListItem(
                id=conv.id,
                other_user=_serialize_participant(other),
                part=_serialize_part_summary(db, conv.part),
                last_message=(
                    ConversationLastMessage(
                        content=last_msg.content,
                        created_at=last_msg.created_at,
                        is_mine=(last_msg.sender_id == my_id),
                    )
                    if last_msg
                    else None
                ),
                unread_count=int(unread_count),
                last_message_at=conv.last_message_at,
            )
        )

    return ConversationListResponse(
        conversations=items,
        total_unread=int(total_unread),
    )


# ============================================================
# POST /conversations — Démarrer/continuer une conversation
# ============================================================

@router.post(
    "/",
    response_model=ConversationDetailResponse,
    status_code=status.HTTP_201_CREATED,
)
@limiter.limit("10/minute")
def create_or_continue_conversation(
    request: Request,
    body: ConversationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Initie une conversation avec un vendeur pour une pièce donnée (avec 1er message).
    Idempotent : si la conversation existe déjà pour ce trio, on la réutilise
    (et on "ressuscite" si elle avait été soft-deleted par l'acheteur).
    """
    part = (
        db.query(Part)
        .filter(
            Part.id == body.part_id,
            Part.is_active == True,  # noqa: E712
            Part.deleted_at.is_(None),
        )
        .first()
    )
    if not part:
        raise HTTPException(404, detail="Pièce introuvable ou indisponible.")

    if part.seller_id == current_user.id:
        raise HTTPException(
            400, detail="Vous ne pouvez pas vous contacter vous-même."
        )
    if part.seller_id is None:
        raise HTTPException(400, detail="Cette pièce n'a pas de vendeur associé.")

    seller = db.query(User).filter(User.id == part.seller_id).first()
    if not seller or seller.deleted_at is not None or not seller.is_active:
        raise HTTPException(404, detail="Vendeur introuvable ou inactif.")

    # Get-or-create
    conv = (
        db.query(Conversation)
        .filter(
            Conversation.buyer_id == current_user.id,
            Conversation.seller_id == seller.id,
            Conversation.part_id == part.id,
        )
        .first()
    )

    if conv:
        # Ressuscite la vue buyer si elle avait été masquée
        if conv.deleted_by_buyer_at is not None:
            conv.deleted_by_buyer_at = None
    else:
        conv = Conversation(
            buyer_id=current_user.id,
            seller_id=seller.id,
            part_id=part.id,
        )
        db.add(conv)
        db.flush()  # pour obtenir conv.id

    # Créer le message
    now = datetime.now(timezone.utc)
    msg = Message(
        conversation_id=conv.id,
        sender_id=current_user.id,
        content=body.content,
    )
    db.add(msg)
    conv.last_message_at = now
    db.commit()
    db.refresh(conv)
    db.refresh(msg)

    # Retour : conversation avec ses 50 derniers messages (le nouveau inclus)
    last_messages = (
        db.query(Message)
        .filter(Message.conversation_id == conv.id)
        .order_by(Message.created_at.desc())
        .limit(MESSAGES_PAGE_SIZE)
        .all()
    )
    last_messages.reverse()

    return ConversationDetailResponse(
        id=conv.id,
        other_user=_serialize_participant(seller),
        part=_serialize_part_summary(db, part),
        messages=[_serialize_message(m, current_user.id) for m in last_messages],
        has_more=False,
    )


# ============================================================
# GET /conversations/{id} — Détail + messages paginés
# ============================================================

@router.get("/{conversation_id}", response_model=ConversationDetailResponse)
def get_conversation(
    conversation_id: int,
    before_id: Optional[int] = Query(
        None,
        description="Charge les messages strictement antérieurs à ce message_id (pagination 'Voir plus')",
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conv = _get_conversation_for_user(db, conversation_id, current_user)
    other = _other_user(conv, current_user)

    # Si l'autre user est soft-deleted → 404 (conversation inaccessible)
    if other.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Conversation introuvable.")

    # Query des messages
    q = db.query(Message).filter(Message.conversation_id == conv.id)

    if before_id is not None:
        pivot = (
            db.query(Message)
            .filter(Message.id == before_id, Message.conversation_id == conv.id)
            .first()
        )
        if not pivot:
            raise HTTPException(404, detail="Message de référence introuvable.")
        q = q.filter(Message.created_at < pivot.created_at)

    # On charge (page_size + 1) pour savoir s'il y en a d'autres
    fetched = (
        q.order_by(Message.created_at.desc())
        .limit(MESSAGES_PAGE_SIZE + 1)
        .all()
    )
    has_more = len(fetched) > MESSAGES_PAGE_SIZE
    messages = fetched[:MESSAGES_PAGE_SIZE]
    messages.reverse()  # remettre dans l'ordre chronologique

    return ConversationDetailResponse(
        id=conv.id,
        other_user=_serialize_participant(other),
        part=_serialize_part_summary(db, conv.part),
        messages=[_serialize_message(m, current_user.id) for m in messages],
        has_more=has_more,
    )


# ============================================================
# POST /conversations/{id}/messages — Envoyer un message
# ============================================================

@router.post(
    "/{conversation_id}/messages",
    response_model=MessageResponse,
    status_code=status.HTTP_201_CREATED,
)
@limiter.limit("10/minute")
def send_message(
    request: Request,
    conversation_id: int,
    body: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conv = _get_conversation_for_user(db, conversation_id, current_user)
    other = _other_user(conv, current_user)

    if other.deleted_at is not None:
        raise HTTPException(
            404, detail="Le destinataire n'est plus disponible."
        )

    msg = Message(
        conversation_id=conv.id,
        sender_id=current_user.id,
        content=body.content,
    )
    db.add(msg)
    conv.last_message_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(msg)

    return _serialize_message(msg, current_user.id)


# ============================================================
# PUT /conversations/{id}/read — Marquer tous les messages reçus lus
# ============================================================

@router.put("/{conversation_id}/read", status_code=status.HTTP_204_NO_CONTENT)
def mark_conversation_read(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conv = _get_conversation_for_user(db, conversation_id, current_user)

    db.query(Message).filter(
        Message.conversation_id == conv.id,
        Message.sender_id != current_user.id,
        Message.read_at.is_(None),
    ).update(
        {"read_at": datetime.now(timezone.utc)},
        synchronize_session=False,
    )
    db.commit()


# ============================================================
# DELETE /conversations/{id} — Soft delete de ma vue
# ============================================================

@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation_view(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conv = _get_conversation_for_user(db, conversation_id, current_user)
    now = datetime.now(timezone.utc)

    if conv.buyer_id == current_user.id:
        conv.deleted_by_buyer_at = now
    else:
        conv.deleted_by_seller_at = now

    db.commit()