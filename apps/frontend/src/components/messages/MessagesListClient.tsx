"use client";

import { useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";
import { ConversationListResponse } from "@/types";
import { fetchConversations } from "@/lib/messages-actions";
import ConversationListItem from "./ConversationListItem";

export default function MessagesListClient({
  initial,
  error,
  activeId,
}: {
  initial: ConversationListResponse | null;
  error: string | null;
  activeId?: number;
}) {
  const [data, setData] = useState<ConversationListResponse | null>(initial);
  const [err, setErr] = useState<string | null>(error);

  // Polling toutes les 30 s pour rafraîchir la liste (nouveaux messages, badges)
  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await fetchConversations();
      if (res.data) {
        setData(res.data);
        setErr(null);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  if (err) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 text-center">
        <p className="text-danger text-sm">{err}</p>
      </div>
    );
  }

  if (!data || data.conversations.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-center">
        <div>
          <MessageSquare className="w-12 h-12 text-foreground/20 mx-auto mb-3" />
          <p className="text-sm font-bold text-foreground mb-1">
            Aucune conversation
          </p>
          <p className="text-xs text-foreground/60 max-w-50 mx-auto">
            Contactez un vendeur depuis une fiche produit pour démarrer une
            conversation.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {data.conversations.map((c) => (
        <ConversationListItem
          key={c.id}
          conversation={c}
          active={c.id === activeId}
        />
      ))}
    </div>
  );
}
