"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { Brand, Category, CarModel } from "@/types";
import { createPart } from "@/lib/parts-actions";
import { useToast } from "@/components/ui/Toast";
import PartForm, {
  emptyPartForm,
  PartFormData,
} from "@/components/part/PartForm";

export default function SellFormClient({
  brands,
  categories,
  carModels,
}: {
  brands: Brand[];
  categories: Category[];
  carModels: CarModel[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [formData, setFormData] = useState<PartFormData>(emptyPartForm());
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    const res = await createPart({
      title: formData.title,
      description: formData.description,
      price: parseFloat(formData.price),
      condition: formData.condition,
      zip_code: formData.zip_code,
      city: formData.city,
      region: formData.region,
      stock: parseInt(formData.stock, 10) || 1,
      category_id: parseInt(formData.category_id, 10),
      car_model_id: parseInt(formData.car_model_id, 10),
      _website: formData._website,
    });
    setIsPending(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success(
        "Annonce créée ! Vous pouvez maintenant ajouter des photos.",
      );
      router.push("/mes-pieces");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PartForm
        brands={brands}
        categories={categories}
        carModels={carModels}
        data={formData}
        onChange={setFormData}
        disabled={isPending}
      />

      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        <Link
          href="/mes-pieces"
          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-border font-bold hover:bg-background transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Annuler
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="flex-1 bg-linear-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-lg font-bold shadow-md shadow-orange-500/20 hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          {isPending ? "Création..." : "Publier l'annonce"}
        </button>
      </div>
    </form>
  );
}
