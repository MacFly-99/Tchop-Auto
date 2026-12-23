"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, MessageSquare } from "lucide-react";
import { addToCart } from "@/lib/cart-actions";
import { useToast } from "@/components/ui/Toast";
import ContactSellerModal from "@/components/messages/ContactSellerModal";

interface PartActionsProps {
  partId: number;
  slug: string;
  partTitle: string;
  stock: number;
  isAuthenticated: boolean;
  isOwner: boolean;
}

export default function PartActions({
  partId,
  slug,
  partTitle,
  stock,
  isAuthenticated,
  isOwner,
}: PartActionsProps) {
  const router = useRouter();
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  const outOfStock = stock <= 0;

  const handleAdd = async () => {
    if (outOfStock || pending) return;
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/pieces/${slug}`)}`);
      return;
    }
    setPending(true);
    const res = await addToCart(partId, 1);
    setPending(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Pièce ajoutée au panier.");
    router.refresh();
  };

  const handleContact = () => {
    if (isOwner) return;
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/pieces/${slug}`)}`);
      return;
    }
    setContactOpen(true);
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock || pending}
          className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-linear-to-r from-orange-500 to-red-600 text-white font-bold shadow-md shadow-orange-500/20 hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <ShoppingCart className="w-5 h-5 shrink-0" />
          <span>
            {outOfStock
              ? "Rupture de stock"
              : pending
                ? "Ajout en cours..."
                : "Ajouter au panier"}
          </span>
        </button>

        <button
          type="button"
          onClick={handleContact}
          disabled={isOwner}
          title={isOwner ? "Ceci est votre annonce" : undefined}
          className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-card border border-border text-foreground font-bold hover:border-primary/50 hover:bg-background transition-all whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <MessageSquare className="w-5 h-5 shrink-0" />
          <span>{isOwner ? "Votre annonce" : "Contacter le vendeur"}</span>
        </button>
      </div>

      {contactOpen && (
        <ContactSellerModal
          partId={partId}
          partTitle={partTitle}
          onClose={() => setContactOpen(false)}
        />
      )}
    </>
  );
}
