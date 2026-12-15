import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getAllCarModels, getBrands, getCategories } from "@/lib/api";
import { fetchMyParts } from "@/lib/parts-actions";
import Breadcrumbs from "@/components/Breadcrumbs";
import MyPartsClient from "./MyPartsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mes pièces | Car Palace",
  robots: { index: false, follow: false },
};

export default async function MyPartsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [parts, brands, categories, carModels] = await Promise.all([
    fetchMyParts(),
    getBrands(),
    getCategories(),
    getAllCarModels(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs items={[{ label: "Mes pièces" }]} />

      <MyPartsClient
        parts={parts}
        brands={brands}
        categories={categories}
        carModels={carModels}
      />
    </div>
  );
}
