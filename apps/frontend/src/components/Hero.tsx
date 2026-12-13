"use client";

import { Search, MapPin } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Brand, Category } from "@/types";
import { useState } from "react";

interface HeroProps {
  brands: Brand[];
  categories: Category[];
}

export default function Hero({ brands, categories }: HeroProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // On initialise l'état avec les valeurs actuelles de l'URL (s'il y en a)
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [brandId, setBrandId] = useState(searchParams.get("brand_id") || "");
  const [categoryId, setCategoryId] = useState(
    searchParams.get("category_id") || "",
  );
  const [condition, setCondition] = useState(
    searchParams.get("condition") || "",
  );
  const [city, setCity] = useState(searchParams.get("city") || "");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();

    if (query) params.set("q", query);
    if (brandId) params.set("brand_id", brandId);
    if (categoryId) params.set("category_id", categoryId);
    if (condition) params.set("condition", condition);
    if (city) params.set("city", city);

    router.push(`/?${params.toString()}`);
  };

  return (
    <section className="relative overflow-hidden bg-card border-b border-border py-12 sm:py-20">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 pointer-events-none"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-foreground mb-4 uppercase italic">
          Trouve la pièce{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-500 to-red-600">
            qu&apos;il te faut
          </span>
        </h1>

        <div className="mt-8 max-w-5xl mx-auto">
          <form
            onSubmit={handleSearch}
            className="bg-background border border-border rounded-2xl shadow-xl p-4 sm:p-6"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative grow flex items-center bg-card border border-border rounded-lg focus-within:ring-2 focus-within:ring-primary/50">
                <Search className="absolute left-4 w-5 h-5 text-foreground/40" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher une pièce (ex: plaquette, phare...)"
                  className="w-full pl-12 pr-4 py-3 bg-transparent border-none focus:ring-0 text-foreground outline-none"
                />
              </div>

              <div className="hidden md:flex items-center bg-card border border-border rounded-lg px-3 min-w-50">
                <MapPin className="w-5 h-5 text-foreground/40 mr-2 shrink-0" />
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ville (ex: Paris)"
                  className="w-full bg-transparent border-none focus:ring-0 text-foreground/70 py-3 outline-none"
                />
              </div>

              <button
                type="submit"
                className="bg-linear-to-r from-orange-500 to-red-600 text-white px-8 py-3 rounded-lg font-bold text-lg hover:opacity-90 transition-all w-full sm:w-auto"
              >
                Rechercher
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <select
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                className="w-full bg-card border border-border rounded-lg px-3 py-2.5 text-sm outline-none cursor-pointer"
              >
                <option value="">Toutes les marques</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>

              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-card border border-border rounded-lg px-3 py-2.5 text-sm outline-none cursor-pointer"
              >
                <option value="">Toutes les catégories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full bg-card border border-border rounded-lg px-3 py-2.5 text-sm outline-none cursor-pointer"
              >
                <option value="">Tous les états</option>
                <option value="origine">Origine</option>
                <option value="adaptable">Adaptable</option>
                <option value="occasion">Occasion</option>
                <option value="reconditionne">Reconditionné</option>
              </select>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
