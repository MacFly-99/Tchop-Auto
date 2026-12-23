from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class MessageCreate(BaseModel):
    """Envoi d'un message dans une conversation existante."""
    content: str = Field(..., min_length=1, max_length=5000)


class MessageResponse(BaseModel):
    id: int
    conversation_id: int
    sender_id: int
    content: str
    read_at: Optional[datetime] = None
    created_at: datetime
    is_mine: bool  # Calculé serveur selon le user authentifié

    model_config = {"from_attributes": True}