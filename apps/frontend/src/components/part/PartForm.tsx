"use client";

import { useMemo } from "react";
import { Brand, Category, CarModel, ConditionEnum } from "@/types";

export interface PartFormData {
  title: string;
  description: string;
  price: string;
  condition: ConditionEnum;
  stock: string;
  category_id: string;
  brand_id: string;
  car_model_id: string;
  zip_code: string;
  city: string;
  region: string;
  _website: string; // honeypot anti-bot
}

export function emptyPartForm(): PartFormData {
  return {
    title: "",
    description: "",
    price: "",
    condition: "occasion",
    stock: "1",
    category_id: "",
    brand_id: "",
    car_model_id: "",
    zip_code: "",
    city: "",
    region: "",
    _website: "",
  };
}

interface PartFormProps {
  brands: Brand[];
  categories: Category[];
  carModels: CarModel[];
  data: PartFormData;
  onChange: (data: PartFormData) => void;
  disabled?: boolean;
}

const inputClass =
  "w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none disabled:opacity-50";

export default function PartForm({
  brands,
  categories,
  carModels,
  data,
  onChange,
  disabled = false,
}: PartFormProps) {
  const filteredModels = useMemo(() => {
    if (!data.brand_id) return [];
    return carModels.filter((m) => m.brand_id === Number(data.brand_id));
  }, [data.brand_id, carModels]);

  const set = <K extends keyof PartFormData>(
    key: K,
    value: PartFormData[K],
  ) => {
    onChange({ ...data, [key]: value });
  };

  const handleBrandChange = (brandId: string) => {
    onChange({ ...data, brand_id: brandId, car_model_id: "" });
  };

  return (
    <div className="space-y-4">
      {/* Honeypot anti-bot : champ caché, un humain ne le remplit jamais */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="part-website">Ne pas remplir ce champ</label>
        <input
          id="part-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={data._website}
          onChange={(e) => set("_website", e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="part-title" className="block text-sm font-medium mb-1">
          Titre <span className="text-danger">*</span>
        </label>
        <input
          id="part-title"
          type="text"
          required
          minLength={3}
          maxLength={150}
          value={data.title}
          onChange={(e) => set("title", e.target.value)}
          disabled={disabled}
          className={inputClass}
          placeholder="Plaquettes de frein avant - Renault Clio 4"
        />
      </div>

      <div>
        <label htmlFor="part-desc" className="block text-sm font-medium mb-1">
          Description <span className="text-danger">*</span>
        </label>
        <textarea
          id="part-desc"
          required
          minLength={10}
          rows={5}
          value={data.description}
          onChange={(e) => set("description", e.target.value)}
          disabled={disabled}
          className={inputClass}
          placeholder="Décrivez la pièce : état, marque, référence, compatibilités..."
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="part-price"
            className="block text-sm font-medium mb-1"
          >
            Prix (€) <span className="text-danger">*</span>
          </label>
          <input
            id="part-price"
            type="number"
            required
            min="0.01"
            step="0.01"
            value={data.price}
            onChange={(e) => set("price", e.target.value)}
            disabled={disabled}
            className={inputClass}
            placeholder="45.90"
          />
        </div>
        <div>
          <label
            htmlFor="part-condition"
            className="block text-sm font-medium mb-1"
          >
            État <span className="text-danger">*</span>
          </label>
          <select
            id="part-condition"
            value={data.condition}
            onChange={(e) => set("condition", e.target.value as ConditionEnum)}
            disabled={disabled}
            className={inputClass}
          >
            <option value="origine">Origine</option>
            <option value="adaptable">Adaptable</option>
            <option value="occasion">Occasion</option>
            <option value="reconditionne">Reconditionné</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="part-stock"
            className="block text-sm font-medium mb-1"
          >
            Stock
          </label>
          <input
            id="part-stock"
            type="number"
            min="0"
            max="999"
            value={data.stock}
            onChange={(e) => set("stock", e.target.value)}
            disabled={disabled}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="part-category"
            className="block text-sm font-medium mb-1"
          >
            Catégorie <span className="text-danger">*</span>
          </label>
          <select
            id="part-category"
            required
            value={data.category_id}
            onChange={(e) => set("category_id", e.target.value)}
            disabled={disabled}
            className={inputClass}
          >
            <option value="">— Choisir —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="part-brand"
            className="block text-sm font-medium mb-1"
          >
            Marque <span className="text-danger">*</span>
          </label>
          <select
            id="part-brand"
            required
            value={data.brand_id}
            onChange={(e) => handleBrandChange(e.target.value)}
            disabled={disabled}
            className={inputClass}
          >
            <option value="">— Choisir —</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="part-model"
            className="block text-sm font-medium mb-1"
          >
            Modèle <span className="text-danger">*</span>
          </label>
          <select
            id="part-model"
            required
            value={data.car_model_id}
            onChange={(e) => set("car_model_id", e.target.value)}
            disabled={disabled || !data.brand_id}
            className={inputClass}
          >
            <option value="">
              {data.brand_id ? "— Choisir —" : "Choisissez une marque d'abord"}
            </option>
            {filteredModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2">
        <span className="text-sm font-bold text-foreground uppercase tracking-wider">
          Localisation
        </span>
        <span className="text-xs text-foreground/60">
          (obligatoire pour la remise en main propre)
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="part-zip" className="block text-sm font-medium mb-1">
            Code postal <span className="text-danger">*</span>
          </label>
          <input
            id="part-zip"
            type="text"
            required
            pattern="\d{5}"
            maxLength={5}
            value={data.zip_code}
            onChange={(e) => set("zip_code", e.target.value)}
            disabled={disabled}
            className={inputClass}
            placeholder="75001"
          />
        </div>
        <div>
          <label htmlFor="part-city" className="block text-sm font-medium mb-1">
            Ville <span className="text-danger">*</span>
          </label>
          <input
            id="part-city"
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={data.city}
            onChange={(e) => set("city", e.target.value)}
            disabled={disabled}
            className={inputClass}
            placeholder="Paris"
          />
        </div>
        <div>
          <label
            htmlFor="part-region"
            className="block text-sm font-medium mb-1"
          >
            Région <span className="text-danger">*</span>
          </label>
          <input
            id="part-region"
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={data.region}
            onChange={(e) => set("region", e.target.value)}
            disabled={disabled}
            className={inputClass}
            placeholder="Île-de-France"
          />
        </div>
      </div>
    </div>
  );
}
