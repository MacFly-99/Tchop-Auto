import { Part } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface PartFilters {
  brand_id?: string;
  category_id?: string;
  condition?: string;
  min_price?: string;
  max_price?: string;
  city?: string;
  region?: string;
  zip_code?: string;
  sort?: string;
}

export function normalizeFilters(
  raw: Record<string, string | string[] | undefined>,
): PartFilters {
  const get = (key: string): string | undefined => {
    const v = raw[key];
    if (typeof v === "string") return v;
    if (Array.isArray(v)) return v[0];
    return undefined;
  };
  return {
    brand_id: get("brand_id"),
    category_id: get("category_id"),
    condition: get("condition"),
    min_price: get("min_price"),
    max_price: get("max_price"),
    city: get("city"),
    region: get("region"),
    zip_code: get("zip_code"),
    sort: get("sort"),
  };
}

export async function getParts(filters: PartFilters = {}): Promise<Part[]> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const qs = params.toString();
  const res = await fetch(`${API_URL}/parts${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Erreur lors de la récupération des pièces");
  return res.json();
}

export async function getPartBySlug(slug: string): Promise<Part | null> {
  const res = await fetch(`${API_URL}/parts/slug/${slug}`, {
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Erreur lors de la récupération de la pièce");
  return res.json();
}

/**
 * Construit l'URL absolue d'une image servie par le backend.
 * NEXT_PUBLIC_API_URL = http://127.0.0.1:8000/api/v1
 * → on retire /api/v1 pour remonter à la racine du backend.
 */
export function getUploadUrl(path: string): string {
  const base = (process.env.NEXT_PUBLIC_API_URL || "").replace(
    /\/api\/v1\/?$/,
    "",
  );
  return `${base}${path}`;
}

export function getPrimaryImageUrl(part: Part): string | null {
  if (!part.images || part.images.length === 0) return null;
  const primary = part.images.find((i) => i.is_primary) || part.images[0];
  return getUploadUrl(primary.url);
}
