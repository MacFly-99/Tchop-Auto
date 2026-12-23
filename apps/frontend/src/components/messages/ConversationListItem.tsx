"use client";

import Link from "next/link";
import Image from "next/image";
import { Package } from "lucide-react";
import { ConversationListItem as ConvItem } from "@/types";
import { getUploadUrl } from "@/lib/parts";

export default function ConversationListItem({
  conversation,
  active,
}: {
  conversation: ConvItem;
  active?: boolean;
}) {
  const otherName =
    conversation.other_user.full_name || conversation.other_user.email;
  const lastMsg = conversation.last_message;
  const preview = lastMsg
    ? `${lastMsg.is_mine ? "Vous : " : ""}${lastMsg.content}`
    : "Aucun message";

  return (
    <Link
      href={`/messages/${conversation.id}`}
      className={`block px-4 py-3 border-b border-border hover:bg-background/50 transition-colors ${
        active ? "bg-background border-l-4 border-l-primary" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="relative w-14 h-14 shrink-0 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 border border-border">
          {conversation.part?.primary_image_url ? (
            <Image
              src={getUploadUrl(conversation.part.primary_image_url)}
              alt={conversation.part.title}
              fill
              sizes="56px"
              className="object-cover"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-foreground/30">
              <Package className="w-6 h-6" />
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-bold text-foreground truncate">
              {otherName}
            </p>
            {conversation.unread_count > 0 && (
              <span className="shrink-0 min-w-5 h-5 px-1.5 flex items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-black">
                {conversation.unread_count}
              </span>
            )}
          </div>
          {conversation.part && (
            <p className="text-xs text-foreground/60 truncate">
              {conversation.part.is_active
                ? conversation.part.title
                : `${conversation.part.title} (annonce supprimée)`}
            </p>
          )}
          <p
            className={`text-xs mt-1 truncate ${
              conversation.unread_count > 0
                ? "text-foreground font-semibold"
                : "text-foreground/60"
            }`}
          >
            {preview}
          </p>
        </div>
      </div>
    </Link>
  );
}
