import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  getAllCarModels,
  getBrands,
  getCategories,
  getRegions,
} from "@/lib/api";
import { fetchAllPartsAdmin } from "@/lib/parts-actions";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdminPartsClient from "./AdminPartsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gestion des pièces | Admin Tchop Auto",
  robots: { index: false, follow: false },
};

export default async function AdminPartsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
    redirect("/login");
  }

  const sp = await searchParams;
  const regionIdRaw =
    typeof sp.region_id === "string" ? parseInt(sp.region_id, 10) : undefined;

  const regionFilterId =
    user.role === "super_admin" && Number.isFinite(regionIdRaw)
      ? regionIdRaw
      : undefined;

  const [parts, brands, categories, carModels, regions] = await Promise.all([
    fetchAllPartsAdmin(regionFilterId),
    getBrands(),
    getCategories(),
    getAllCarModels(),
    user.role === "super_admin" ? getRegions() : Promise.resolve([]),
  ]);

  const regionFilter = regionFilterId
    ? (regions.find((r) => r.id === regionFilterId) ?? null)
    : null;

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
        regionFilter={regionFilter}
      />
    </div>
  );
}
