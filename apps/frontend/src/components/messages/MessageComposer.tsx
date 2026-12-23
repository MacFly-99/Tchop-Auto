"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { Send } from "lucide-react";

export default function MessageComposer({
  onSend,
  disabled,
}: {
  onSend: (content: string) => Promise<{ error?: string }>;
  disabled?: boolean;
}) {
  const [content, setContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || isSending) return;

    setIsSending(true);
    const res = await onSend(trimmed);
    setIsSending(false);

    if (!res.error) {
      setContent("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 p-4 border-t border-border bg-card"
    >
      <textarea
        ref={textareaRef}
        value={content}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Écrire un message..."
        disabled={disabled || isSending}
        rows={1}
        maxLength={5000}
        className="flex-1 resize-none px-4 py-2.5 bg-background border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm text-foreground"
      />
      <button
        type="submit"
        disabled={!content.trim() || isSending || disabled}
        className="p-3 bg-linear-to-r from-orange-500 to-red-600 text-white rounded-xl hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        aria-label="Envoyer le message"
      >
        <Send className="w-4 h-4" />
      </button>
    </form>
  );
}
