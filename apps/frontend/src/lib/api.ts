import { Brand, Category } from "@/types";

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
