import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getAllCarModels, getBrands, getCategories } from "@/lib/api";
import { fetchAllPartsAdmin } from "@/lib/parts-actions";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdminPartsClient from "./AdminPartsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gestion des pièces | Admin Tchop Auto",
  robots: { index: false, follow: false },
};

export default async function AdminPartsPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
    redirect("/login");
  }

  const [parts, brands, categories, carModels] = await Promise.all([
    fetchAllPartsAdmin(),
    getBrands(),
    getCategories(),
    getAllCarModels(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs
        items={[{ label: "Admin", href: "/admin" }, { label: "Pièces" }]}
      />
      <AdminPartsClient
        parts={parts}
        currentUser={user}
        brands={brands}
        categories={categories}
        carModels={carModels}
      />
    </div>
  );
}
