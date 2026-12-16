"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Brand, Category } from "@/types";
import { PartFilters } from "@/lib/parts";
import { Filter, RotateCcw, Search } from "lucide-react";

const inputClass =
  "w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:ring-2 focus:ring-primary outline-none";

export default function CatalogueFilters({
  brands,
  categories,
  currentFilters,
}: {
  brands: Brand[];
  categories: Category[];
  currentFilters: PartFilters;
}) {
  const router = useRouter();
  const [q, setQ] = useState(currentFilters.q || "");
  const [brandId, setBrandId] = useState(currentFilters.brand_id || "");
  const [categoryId, setCategoryId] = useState(
    currentFilters.category_id || "",
  );
  const [condition, setCondition] = useState(currentFilters.condition || "");
  const [minPrice, setMinPrice] = useState(currentFilters.min_price || "");
  const [maxPrice, setMaxPrice] = useState(currentFilters.max_price || "");
  const [city, setCity] = useState(currentFilters.city || "");
  const [region, setRegion] = useState(currentFilters.region || "");
  const [zipCode, setZipCode] = useState(currentFilters.zip_code || "");
  const [sort, setSort] = useState(currentFilters.sort || "newest");

  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (brandId) params.set("brand_id", brandId);
    if (categoryId) params.set("category_id", categoryId);
    if (condition) params.set("condition", condition);
    if (minPrice) params.set("min_price", minPrice);
    if (maxPrice) params.set("max_price", maxPrice);
    if (city) params.set("city", city);
    if (region) params.set("region", region);
    if (zipCode) params.set("zip_code", zipCode);
    if (sort && sort !== "newest") params.set("sort", sort);
    const qs = params.toString();
    router.push(`/catalogue${qs ? `?${qs}` : ""}`);
  };

  const reset = () => {
    setQ("");
    setBrandId("");
    setCategoryId("");
    setCondition("");
    setMinPrice("");
    setMaxPrice("");
    setCity("");
    setRegion("");
    setZipCode("");
    setSort("newest");
    router.push("/catalogue");
  };

  return (
    <form
      onSubmit={apply}
      className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4 sticky top-24"
    >
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
          <Filter className="w-4 h-4 text-primary" /> Filtres
        </h2>
        <button
          type="button"
          onClick={reset}
          className="text-xs font-bold text-foreground/60 hover:text-primary flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3 h-3" /> Réinitialiser
        </button>
      </div>

      {/* Recherche par mots-clés */}
      <div>
        <label
          htmlFor="f-q"
          className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1"
        >
          Recherche
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
          <input
            id="f-q"
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className={`${inputClass} pl-9`}
            placeholder="Plaquette, phare..."
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="f-brand"
          className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1"
        >
          Marque
        </label>
        <select
          id="f-brand"
          value={brandId}
          onChange={(e) => setBrandId(e.target.value)}
          className={inputClass}
        >
          <option value="">Toutes les marques</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="f-category"
          className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1"
        >
          Catégorie
        </label>
        <select
          id="f-category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className={inputClass}
        >
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="f-condition"
          className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1"
        >
          État
        </label>
        <select
          id="f-condition"
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          className={inputClass}
        >
          <option value="">Tous les états</option>
          <option value="origine">Origine</option>
          <option value="adaptable">Adaptable</option>
          <option value="occasion">Occasion</option>
          <option value="reconditionne">Reconditionné</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label
            htmlFor="f-min"
            className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1"
          >
            Prix min (€)
          </label>
          <input
            id="f-min"
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className={inputClass}
            placeholder="0"
          />
        </div>
        <div>
          <label
            htmlFor="f-max"
            className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1"
          >
            Prix max (€)
          </label>
          <input
            id="f-max"
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className={inputClass}
            placeholder="9999"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="f-region"
          className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1"
        >
          Région
        </label>
        <input
          id="f-region"
          type="text"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className={inputClass}
          placeholder="Île-de-France"
        />
      </div>

      <div>
        <label
          htmlFor="f-city"
          className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1"
        >
          Ville
        </label>
        <input
          id="f-city"
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className={inputClass}
          placeholder="Paris"
        />
      </div>

      <div>
        <label
          htmlFor="f-zip"
          className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1"
        >
          Code postal
        </label>
        <input
          id="f-zip"
          type="text"
          value={zipCode}
          onChange={(e) => setZipCode(e.target.value)}
          className={inputClass}
          placeholder="75000"
          maxLength={5}
        />
      </div>

      <div>
        <label
          htmlFor="f-sort"
          className="block text-xs font-bold uppercase tracking-wider text-foreground/70 mb-1"
        >
          Trier par
        </label>
        <select
          id="f-sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className={inputClass}
        >
          <option value="newest">Plus récentes</option>
          <option value="price_asc">Prix croissant</option>
          <option value="price_desc">Prix décroissant</option>
        </select>
      </div>

      <button
        type="submit"
        className="w-full bg-linear-to-r from-orange-500 to-red-600 text-white py-2.5 rounded-lg font-bold text-sm hover:opacity-90 transition-all shadow-md shadow-orange-500/20"
      >
        Appliquer les filtres
      </button>
    </form>
  );
}
