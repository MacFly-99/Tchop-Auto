import { Brand, Category, Part } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getBrands(): Promise<Brand[]> {
  const res = await fetch(`${API_URL}/brands`, { cache: "no-store" });
  if (!res.ok) throw new Error("Erreur lors de la récupération des marques");
  return res.json();
}

export async function getCategories(): Promise<Category[]> {
  const res = await fetch(`${API_URL}/categories`, { cache: "no-store" });
  if (!res.ok) throw new Error("Erreur lors de la récupération des catégories");
  return res.json();
}

export async function getParts(
  searchParams: Record<string, string | string[] | undefined>,
): Promise<Part[]> {
  const params = new URLSearchParams();

  // On mappe nos paramètres d'URL vers ceux attendus par FastAPI
  if (searchParams.brand_id)
    params.append("brand_id", searchParams.brand_id as string);
  if (searchParams.category_id)
    params.append("category_id", searchParams.category_id as string);
  if (searchParams.condition)
    params.append("condition", searchParams.condition as string);
  if (searchParams.city) params.append("city", searchParams.city as string);
  if (searchParams.min_price)
    params.append("min_price", searchParams.min_price as string);
  if (searchParams.max_price)
    params.append("max_price", searchParams.max_price as string);

  const res = await fetch(`${API_URL}/parts?${params.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Erreur lors de la récupération des pièces");
  return res.json();
}
