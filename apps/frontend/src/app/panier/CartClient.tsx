"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  Search,
  AlertTriangle,
} from "lucide-react";
import { CartItem, CartResponse } from "@/types";
import { updateCartItem, removeCartItem, clearCart } from "@/lib/cart-actions";
import { getPrimaryImageUrl } from "@/lib/parts";
import { useToast } from "@/components/ui/Toast";
import Modal from "@/components/ui/Modal";

export default function CartClient({
  initialCart,
}: {
  initialCart: CartResponse;
}) {
  const router = useRouter();
  const toast = useToast();
  const [cart, setCart] = useState<CartResponse>(initialCart);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [clearOpen, setClearOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const changeQuantity = async (item: CartItem, nextQty: number) => {
    const maxQty = Math.min(99, item.part.stock);
    const clamped = Math.max(1, Math.min(nextQty, maxQty));
    if (clamped === item.quantity) return;

    setPendingId(item.id);
    const res = await updateCartItem(item.id, clamped);
    setPendingId(null);

    if (res.error) {
      toast.error(res.error);
    } else if (res.cart) {
      setCart(res.cart);
      router.refresh();
    }
  };

  const removeItem = async (item: CartItem) => {
    setPendingId(item.id);
    const res = await removeCartItem(item.id);
    setPendingId(null);

    if (res.error) {
      toast.error(res.error);
    } else if (res.cart) {
      setCart(res.cart);
      toast.success("Article retiré du panier.");
      router.refresh();
    }
  };

  const handleClear = async () => {
    setClearing(true);
    const res = await clearCart();
    setClearing(false);
    if (res.error) {
      toast.error(res.error);
    } else if (res.cart) {
      setCart(res.cart);
      setClearOpen(false);
      toast.success("Panier vidé.");
      router.refresh();
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="mt-4 bg-card border border-border rounded-2xl p-12 text-center shadow-sm">
        <div className="bg-background w-20 h-20 mx-auto rounded-full flex items-center justify-center border border-border mb-6">
          <ShoppingCart className="w-10 h-10 text-foreground/30" />
        </div>
        <h1 className="text-2xl font-black text-foreground mb-2">
          Votre panier est vide
        </h1>
        <p className="text-foreground/60 mb-8 max-w-md mx-auto">
          Parcourez le catalogue pour trouver la pièce qu&apos;il vous faut.
        </p>
        <Link
          href="/catalogue"
          className="inline-flex items-center gap-2 bg-linear-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-lg font-bold shadow-md shadow-orange-500/20 hover:opacity-90 transition-all"
        >
          Parcourir le catalogue <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-2 mb-8">
        <div>
          <h1 className="text-3xl font-black text-foreground">Mon panier</h1>
          <p className="text-foreground/60 mt-1">
            {cart.total_items} article{cart.total_items > 1 ? "s" : ""} dans
            votre panier
          </p>
        </div>
        <button
          onClick={() => setClearOpen(true)}
          className="text-sm font-bold text-danger hover:bg-danger/10 px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          type="button"
        >
          <Trash2 className="w-4 h-4" /> Vider le panier
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
        {/* Liste des articles */}
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <ul className="divide-y divide-border">
            {cart.items.map((item) => {
              const imageUrl = getPrimaryImageUrl(item.part);
              const isPending = pendingId === item.id;
              const maxQty = Math.min(99, item.part.stock);
              const atMaxStock = item.quantity >= item.part.stock;

              return (
                <li key={item.id} className="p-4 sm:p-5 flex gap-4">
                  <Link
                    href={`/pieces/${item.part.slug}`}
                    className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 border border-border"
                  >
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={item.part.title}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center text-foreground/20">
                        <Search className="w-8 h-8" />
                      </span>
                    )}
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/pieces/${item.part.slug}`}
                      className="font-bold text-foreground leading-tight line-clamp-2 hover:text-primary transition-colors"
                    >
                      {item.part.title}
                    </Link>
                    <p className="text-xs text-foreground/60 mt-1">
                      {item.part.car_model?.brand?.name}{" "}
                      {item.part.car_model?.name}
                    </p>
                    <p className="text-sm font-medium text-foreground/70 mt-1">
                      {item.unit_price.toFixed(2)} € / unité
                    </p>

                    {atMaxStock && (
                      <p className="text-xs text-warning font-medium mt-1 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Stock maximum
                        atteint ({item.part.stock})
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-3 gap-3 flex-wrap">
                      {/* Stepper quantité */}
                      <div className="flex items-center border border-border rounded-lg overflow-hidden bg-background">
                        <button
                          type="button"
                          onClick={() =>
                            changeQuantity(item, item.quantity - 1)
                          }
                          disabled={isPending || item.quantity <= 1}
                          className="p-2 hover:bg-card transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          aria-label="Diminuer la quantité"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-4 text-sm font-bold text-foreground min-w-10 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            changeQuantity(item, item.quantity + 1)
                          }
                          disabled={isPending || item.quantity >= maxQty}
                          className="p-2 hover:bg-card transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          aria-label="Augmenter la quantité"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-lg font-black text-foreground">
                          {item.subtotal.toFixed(2)} €
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(item)}
                          disabled={isPending}
                          className="p-2 text-danger hover:bg-danger/10 rounded-lg transition-colors disabled:opacity-50"
                          aria-label={`Retirer ${item.part.title} du panier`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Récapitulatif */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="bg-card border border-border rounded-xl shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-black text-foreground">
              Récapitulatif
            </h2>

            <div className="flex justify-between text-sm text-foreground/70">
              <span>
                Sous-total ({cart.total_items} article
                {cart.total_items > 1 ? "s" : ""})
              </span>
              <span className="font-bold text-foreground">
                {cart.total_amount.toFixed(2)} €
              </span>
            </div>
            <div className="flex justify-between text-sm text-foreground/70">
              <span>Livraison</span>
              <span className="italic text-foreground/50">
                Calculée à la commande
              </span>
            </div>

            <div className="border-t border-border pt-4 flex justify-between items-baseline">
              <span className="text-base font-bold text-foreground">Total</span>
              <span className="text-2xl font-black text-foreground">
                {cart.total_amount.toFixed(2)} €
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                toast.info("Le paiement en ligne sera bientôt disponible.")
              }
              className="w-full bg-linear-to-r from-orange-500 to-red-600 text-white py-3 rounded-lg font-bold shadow-md shadow-orange-500/20 hover:opacity-90 transition-all flex items-center justify-center gap-2"
            >
              Passer commande <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-xs text-foreground/50 text-center">
              Paiement sécurisé — bientôt disponible
            </p>
          </div>
        </aside>
      </div>

      {clearOpen && (
        <Modal
          onClose={() => setClearOpen(false)}
          maxWidth="sm"
          ariaLabel="Vider le panier"
        >
          <div className="flex items-start gap-4 mb-6">
            <div className="bg-danger/10 p-3 rounded-full shrink-0">
              <AlertTriangle className="w-6 h-6 text-danger" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">
                Vider le panier ?
              </h2>
              <p className="text-sm text-foreground/70 mt-2">
                Tous les articles seront retirés de votre panier. Cette action
                est irréversible.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setClearOpen(false)}
              disabled={clearing}
              className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-background transition-colors disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={clearing}
              className="px-4 py-2 rounded-lg bg-danger text-white text-sm font-bold hover:bg-danger/90 transition-colors disabled:opacity-50"
            >
              {clearing ? "Vidage..." : "Vider le panier"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
