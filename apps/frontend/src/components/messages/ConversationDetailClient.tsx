"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Package } from "lucide-react";
import { ConversationDetail } from "@/types";
import {
  fetchConversation,
  sendMessage,
  markConversationRead,
} from "@/lib/messages-actions";
import { getUploadUrl } from "@/lib/parts";
import MessageBubble from "./MessageBubble";
import MessageComposer from "./MessageComposer";
import { useToast } from "@/components/ui/Toast";

export default function ConversationDetailClient({
  initial,
}: {
  initial: ConversationDetail;
}) {
  const toast = useToast();
  const [conv, setConv] = useState<ConversationDetail>(initial);
  const [loadingMore, setLoadingMore] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const lastMessageIdRef = useRef<number | null>(
    initial.messages[initial.messages.length - 1]?.id ?? null,
  );

  const otherName = conv.other_user.full_name || conv.other_user.email;

  // Scroll bottom UNIQUEMENT dans le conteneur de messages (jamais le body)
  const scrollToBottom = (behavior: ScrollBehavior = "auto") => {
    const container = messagesContainerRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior });
  };

  // Marque comme lu au montage + notifie la Navbar pour rafraîchir le badge
  useEffect(() => {
    markConversationRead(conv.id).then(() => {
      window.dispatchEvent(new Event("unread:refresh"));
    });
  }, [conv.id]);

  // Scroll bottom au montage initial (conteneur uniquement)
  useEffect(() => {
    const t = setTimeout(() => scrollToBottom(), 50);
    return () => clearTimeout(t);
  }, []);

  // Polling toutes les 15 s
  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await fetchConversation(conv.id);
      if (!res.data) return;

      const newLastId =
        res.data.messages[res.data.messages.length - 1]?.id ?? null;
      const hadNew =
        newLastId !== null && newLastId !== lastMessageIdRef.current;

      if (!hadNew) return;

      lastMessageIdRef.current = newLastId;

      // Détecte si l'utilisateur était déjà en bas AVANT d'ajouter les msgs
      const container = messagesContainerRef.current;
      const wasNearBottom = container
        ? container.scrollHeight -
            container.scrollTop -
            container.clientHeight <
          120
        : true;

      // Merge par ID : n'ajoute que les nouveaux messages (préserve l'historique
      // "Voir plus" déjà chargé par l'utilisateur)
      setConv((prev) => {
        const existingIds = new Set(prev.messages.map((m) => m.id));
        const newMessages = res.data!.messages.filter(
          (m) => !existingIds.has(m.id),
        );
        if (newMessages.length === 0) return prev;
        return { ...prev, messages: [...prev.messages, ...newMessages] };
      });

      markConversationRead(conv.id).then(() => {
        window.dispatchEvent(new Event("unread:refresh"));
      });

      if (wasNearBottom) {
        setTimeout(() => scrollToBottom("smooth"), 50);
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [conv.id]);

  const handleSend = async (content: string): Promise<{ error?: string }> => {
    const res = await sendMessage(conv.id, content);
    if (res.error) {
      toast.error(res.error);
      return { error: res.error };
    }
    if (res.data) {
      setConv((prev) => ({
        ...prev,
        messages: [...prev.messages, res.data!],
      }));
      lastMessageIdRef.current = res.data.id;
      setTimeout(() => scrollToBottom("smooth"), 50);
    }
    return {};
  };

  const handleLoadMore = async () => {
    const oldest = conv.messages[0];
    if (!oldest) return;
    setLoadingMore(true);
    const res = await fetchConversation(conv.id, oldest.id);
    setLoadingMore(false);
    if (res.data) {
      setConv((prev) => ({
        ...prev,
        messages: [...res.data!.messages, ...prev.messages],
        has_more: res.data!.has_more,
      }));
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="p-4 border-b border-border bg-card shrink-0">
        <div className="flex items-center gap-3">
          <Link
            href="/messages"
            className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-background"
            aria-label="Retour à la liste"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>

          {conv.part && (
            <Link
              href={conv.part.is_active ? `/pieces/${conv.part.slug}` : "#"}
              className={`flex items-center gap-3 group flex-1 min-w-0 ${
                conv.part.is_active ? "" : "pointer-events-none"
              }`}
            >
              <div className="relative w-12 h-12 shrink-0 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 border border-border">
                {conv.part.primary_image_url ? (
                  <Image
                    src={getUploadUrl(conv.part.primary_image_url)}
                    alt={conv.part.title}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-foreground/30">
                    <Package className="w-5 h-5" />
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-foreground truncate group-hover:text-primary">
                  {conv.part.title}
                </p>
                <p className="text-xs text-foreground/60">
                  {conv.part.is_active ? (
                    <span className="font-medium">
                      {conv.part.price.toFixed(2)} €
                    </span>
                  ) : (
                    <span className="text-danger">Annonce supprimée</span>
                  )}
                </p>
              </div>
            </Link>
          )}

          <div className="text-right shrink-0 ml-auto">
            <p className="text-xs text-foreground/60">Conversation avec</p>
            <p className="text-sm font-bold text-foreground truncate max-w-40">
              {otherName}
            </p>
          </div>
        </div>
      </div>

      {/* Messages (ref sur le conteneur scrollable) */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-3 bg-background"
      >
        {conv.has_more && (
          <div className="text-center">
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="text-xs font-bold text-secondary hover:underline disabled:opacity-50"
              type="button"
            >
              {loadingMore ? "Chargement..." : "Voir les messages plus anciens"}
            </button>
          </div>
        )}

        {conv.messages.length === 0 ? (
          <div className="text-center text-sm text-foreground/50 py-8">
            Aucun message pour l&apos;instant.
          </div>
        ) : (
          conv.messages.map((m) => <MessageBubble key={m.id} message={m} />)
        )}
      </div>

      {/* Composer */}
      <div className="shrink-0">
        <MessageComposer onSend={handleSend} />
      </div>
    </div>
  );
}
