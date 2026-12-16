import { Brand, Category, CarModel, Region } from "@/types";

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

export async function getAllCarModels(): Promise<CarModel[]> {
  const res = await fetch(`${API_URL}/car-models`, { cache: "no-store" });
  if (!res.ok) throw new Error("Erreur lors de la récupération des modèles");
  return res.json();
}

export async function getRegions(): Promise<Region[]> {
  const res = await fetch(`${API_URL}/regions`, { cache: "no-store" });
  if (!res.ok) throw new Error("Erreur lors de la récupération des régions");
  return res.json();
}
