from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

from app.schemas.message import MessageResponse
from app.schemas.region import RegionResponse


class ConversationParticipant(BaseModel):
    """Résumé de l'autre participant (jamais le user connecté)."""
    id: int
    full_name: Optional[str] = None
    email: str
    region: Optional[RegionResponse] = None

    model_config = {"from_attributes": True}


class ConversationPartSummary(BaseModel):
    """Résumé de la pièce liée à la conversation (nullable si purgée)."""
    id: int
    title: str
    slug: str
    price: float
    is_active: bool
    primary_image_url: Optional[str] = None


class ConversationLastMessage(BaseModel):
    """Aperçu du dernier message pour la liste."""
    content: str
    created_at: datetime
    is_mine: bool


class ConversationListItem(BaseModel):
    """Item de la liste des conversations (sidebar)."""
    id: int
    other_user: ConversationParticipant
    part: Optional[ConversationPartSummary] = None
    last_message: Optional[ConversationLastMessage] = None
    unread_count: int
    last_message_at: datetime


class ConversationListResponse(BaseModel):
    conversations: List[ConversationListItem] = []
    total_unread: int = 0


class ConversationDetailResponse(BaseModel):
    """Détail complet d'une conversation (ouverture de la page)."""
    id: int
    other_user: ConversationParticipant
    part: Optional[ConversationPartSummary] = None
    messages: List[MessageResponse] = []
    has_more: bool = False  # true = il reste des messages plus anciens à charger


class ConversationCreate(BaseModel):
    """Démarrer/continuer une conversation (avec 1er message atomique)."""
    part_id: int
    content: str = Field(..., min_length=1, max_length=5000)


class UnreadCountResponse(BaseModel):
    total_unread: int