"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Send } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { startConversation } from "@/lib/messages-actions";

export default function ContactSellerModal({
  partId,
  partTitle,
  onClose,
}: {
  partId: number;
  partTitle: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const [content, setContent] = useState(
    "Bonjour, je suis intéressé(e) par votre pièce. Est-elle toujours disponible ?",
  );
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || trimmed.length > 5000) return;
    setIsPending(true);
    const res = await startConversation(partId, trimmed);
    setIsPending(false);
    if (res.error) {
      toast.error(res.error);
    } else if (res.data) {
      toast.success("Message envoyé.");
      onClose();
      router.push(`/messages/${res.data.id}`);
    }
  };

  return (
    <Modal onClose={onClose} maxWidth="lg" ariaLabel="Contacter le vendeur">
      <div className="flex items-center gap-3 mb-4 pr-8">
        <div className="bg-primary/10 p-2.5 rounded-xl">
          <MessageSquare className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">
            Contacter le vendeur
          </h2>
          <p className="text-xs text-foreground/60 mt-0.5 truncate max-w-75">
            {partTitle}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="contact-msg"
            className="block text-sm font-medium mb-1"
          >
            Votre message
          </label>
          <textarea
            id="contact-msg"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            maxLength={5000}
            required
            className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm text-foreground resize-none"
          />
          <p className="text-xs text-foreground/50 mt-1">
            {content.length} / 5000
          </p>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-background transition-colors disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isPending || !content.trim()}
            className="px-4 py-2 rounded-lg bg-linear-to-r from-orange-500 to-red-600 text-white text-sm font-bold hover:opacity-90 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            {isPending ? "Envoi..." : "Envoyer"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
