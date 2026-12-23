"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { ConversationDetail, ConversationListResponse, Message } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getAuthHeader() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) throw new Error("Non authentifié");
  return { Authorization: `Bearer ${token}` };
}

export async function fetchConversations(): Promise<{
  error?: string;
  data?: ConversationListResponse;
}> {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${API_URL}/conversations/`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return {
        error: err.detail || "Erreur lors de la récupération des conversations",
      };
    }
    return { data: await res.json() };
  } catch {
    return { error: "Vous devez être connecté pour voir vos messages." };
  }
}

export async function fetchConversation(
  conversationId: number,
  beforeId?: number,
): Promise<{ error?: string; data?: ConversationDetail }> {
  try {
    const headers = await getAuthHeader();
    const qs = beforeId ? `?before_id=${beforeId}` : "";
    const res = await fetch(`${API_URL}/conversations/${conversationId}${qs}`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { error: err.detail || "Conversation introuvable" };
    }
    return { data: await res.json() };
  } catch {
    return { error: "Vous devez être connecté." };
  }
}

export async function startConversation(
  partId: number,
  content: string,
): Promise<{ error?: string; data?: ConversationDetail }> {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${API_URL}/conversations/`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ part_id: partId, content }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { error: err.detail || "Erreur lors de l'envoi du message" };
    }
    return { data: await res.json() };
  } catch {
    return { error: "Vous devez être connecté." };
  }
}

export async function sendMessage(
  conversationId: number,
  content: string,
): Promise<{ error?: string; data?: Message }> {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(
      `${API_URL}/conversations/${conversationId}/messages`,
      {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      },
    );
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { error: err.detail || "Erreur lors de l'envoi" };
    }
    return { data: await res.json() };
  } catch {
    return { error: "Vous devez être connecté." };
  }
}

export async function markConversationRead(
  conversationId: number,
): Promise<{ error?: string }> {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${API_URL}/conversations/${conversationId}/read`, {
      method: "PUT",
      headers,
    });
    if (!res.ok && res.status !== 204) {
      return { error: "Erreur" };
    }
    return {};
  } catch {
    return { error: "Vous devez être connecté." };
  }
}

export async function deleteConversation(
  conversationId: number,
): Promise<{ error?: string }> {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${API_URL}/conversations/${conversationId}`, {
      method: "DELETE",
      headers,
    });
    if (!res.ok && res.status !== 204) {
      const err = await res.json().catch(() => ({}));
      return { error: err.detail || "Erreur" };
    }
    revalidatePath("/messages");
    return {};
  } catch {
    return { error: "Vous devez être connecté." };
  }
}

export async function fetchUnreadCount(): Promise<number> {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${API_URL}/conversations/unread-count`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) return 0;
    const data = await res.json();
    return data.total_unread || 0;
  } catch {
    return 0;
  }
}
