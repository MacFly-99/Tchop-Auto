"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { Part, PartAdmin, PartImage } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getAuthHeader() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) throw new Error("Non authentifié");
  return { Authorization: `Bearer ${token}` };
}

export interface PartCreateInput {
  title: string;
  description: string;
  price: number;
  condition: string;
  zip_code: string;
  city: string;
  region: string;
  stock: number;
  category_id: number;
  car_model_id: number;
  _website?: string; // honeypot
}

export interface PartUpdateInput {
  title?: string;
  description?: string;
  price?: number;
  condition?: string;
  zip_code?: string;
  city?: string;
  region?: string;
  stock?: number;
  category_id?: number;
  car_model_id?: number;
  is_active?: boolean;
  _website?: string; // honeypot
}

export async function fetchMyParts(): Promise<Part[]> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/parts/me`, {
    headers,
    cache: "no-store",
  });
  if (!res.ok)
    throw new Error("Erreur lors de la récupération de vos annonces");
  return res.json();
}

export async function fetchAllPartsAdmin(
  regionId?: number,
): Promise<PartAdmin[]> {
  const headers = await getAuthHeader();
  const qs = regionId ? `?region_id=${regionId}` : "";
  const res = await fetch(`${API_URL}/parts/admin/all${qs}`, {
    headers,
    cache: "no-store",
  });
  if (!res.ok)
    throw new Error("Erreur lors de la récupération de toutes les pièces");
  return res.json();
}

export async function createPart(
  data: PartCreateInput,
): Promise<{ error?: string; part?: Part }> {
  if (data._website && data._website.length > 0) {
    console.warn("[SECURITY] Honeypot triggered on createPart");
    return { error: "Une erreur est survenue lors de la création." };
  }

  const payload = { ...data };
  delete payload._website;

  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/parts/`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la création" };
  }
  revalidatePath("/mes-pieces");
  revalidatePath("/catalogue");
  revalidatePath("/");
  return { part: await res.json() };
}

export async function updatePart(
  partId: number,
  data: PartUpdateInput,
): Promise<{ error?: string; part?: Part }> {
  if (data._website && data._website.length > 0) {
    console.warn("[SECURITY] Honeypot triggered on updatePart");
    return { error: "Une erreur est survenue lors de la modification." };
  }

  const payload = { ...data };
  delete payload._website;

  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/parts/${partId}`, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la modification" };
  }
  revalidatePath("/mes-pieces");
  revalidatePath("/catalogue");
  revalidatePath("/");
  revalidatePath("/admin/parts");
  return { part: await res.json() };
}

export async function deletePart(partId: number): Promise<{ error?: string }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/parts/${partId}`, {
    method: "DELETE",
    headers,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la suppression" };
  }
  revalidatePath("/mes-pieces");
  revalidatePath("/catalogue");
  revalidatePath("/");
  revalidatePath("/admin/parts");
  return {};
}

export async function uploadPartImage(
  partId: number,
  formData: FormData,
): Promise<{ error?: string; image?: PartImage }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/parts/${partId}/images`, {
    method: "POST",
    headers,
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de l'upload" };
  }
  revalidatePath("/mes-pieces");
  return { image: await res.json() };
}

export async function deletePartImage(
  partId: number,
  imageId: number,
): Promise<{ error?: string }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/parts/${partId}/images/${imageId}`, {
    method: "DELETE",
    headers,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la suppression de l'image" };
  }
  revalidatePath("/mes-pieces");
  return {};
}
