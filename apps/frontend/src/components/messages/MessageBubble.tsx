"use client";

import { Message } from "@/types";

export default function MessageBubble({ message }: { message: Message }) {
  const date = new Date(message.created_at);
  const timeStr = date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const dayStr = date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });

  return (
    <div
      className={`flex ${message.is_mine ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2 ${
          message.is_mine
            ? "bg-linear-to-r from-orange-500 to-red-600 text-white rounded-br-sm"
            : "bg-card border border-border text-foreground rounded-bl-sm"
        }`}
      >
        <p className="text-sm whitespace-pre-line wrap-break-word">
          {message.content}
        </p>
        <p
          className={`text-[10px] mt-1 ${
            message.is_mine ? "text-white/70" : "text-foreground/50"
          }`}
        >
          {dayStr} · {timeStr}
        </p>
      </div>
    </div>
  );
}
