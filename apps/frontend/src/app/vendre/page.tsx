import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getAllCarModels, getBrands, getCategories } from "@/lib/api";
import Breadcrumbs from "@/components/Breadcrumbs";
import SellFormClient from "./SellFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Vendre une pièce | Auto Tchop",
  description:
    "Publiez une annonce pour vendre votre pièce auto en quelques secondes.",
  robots: { index: false, follow: false },
};

export default async function SellPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [brands, categories, carModels] = await Promise.all([
    getBrands(),
    getCategories(),
    getAllCarModels(),
  ]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs items={[{ label: "Vendre une pièce" }]} />

      <div className="mb-8">
        <h1 className="text-3xl font-black text-foreground">
          Vendre une pièce
        </h1>
        <p className="text-foreground/60 mt-2">
          Remplissez le formulaire pour publier votre annonce. Vous pourrez
          ajouter des photos juste après.
        </p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <SellFormClient
          brands={brands}
          categories={categories}
          carModels={carModels}
        />
      </div>
    </div>
  );
}
