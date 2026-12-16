"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { CartResponse } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getAuthHeader() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) throw new Error("Non authentifié");
  return { Authorization: `Bearer ${token}` };
}

function revalidateCart() {
  revalidatePath("/panier");
  revalidatePath("/", "layout");
}

export async function fetchCart(): Promise<CartResponse> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/cart/`, { headers, cache: "no-store" });
  if (!res.ok) throw new Error("Erreur lors de la récupération du panier");
  return res.json();
}

export async function fetchCartCount(): Promise<number> {
  try {
    const cart = await fetchCart();
    return cart.total_items;
  } catch {
    return 0;
  }
}

export async function addToCart(
  partId: number,
  quantity: number = 1,
): Promise<{ error?: string; cart?: CartResponse }> {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${API_URL}/cart/items`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ part_id: partId, quantity }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { error: err.detail || "Erreur lors de l'ajout au panier" };
    }
    revalidateCart();
    return { cart: await res.json() };
  } catch {
    return { error: "Vous devez être connecté pour ajouter au panier." };
  }
}

export async function updateCartItem(
  itemId: number,
  quantity: number,
): Promise<{ error?: string; cart?: CartResponse }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/cart/items/${itemId}`, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ quantity }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la mise à jour" };
  }
  revalidateCart();
  return { cart: await res.json() };
}

export async function removeCartItem(
  itemId: number,
): Promise<{ error?: string; cart?: CartResponse }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/cart/items/${itemId}`, {
    method: "DELETE",
    headers,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la suppression" };
  }
  revalidateCart();
  return { cart: await res.json() };
}

export async function clearCart(): Promise<{
  error?: string;
  cart?: CartResponse;
}> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/cart/`, {
    method: "DELETE",
    headers,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors du vidage du panier" };
  }
  revalidateCart();
  return { cart: await res.json() };
}
