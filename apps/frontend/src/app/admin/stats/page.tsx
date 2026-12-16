import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Users, Package, ShoppingCart } from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { getRegions } from "@/lib/api";
import { fetchStatsSector } from "@/lib/stats-actions";

import Breadcrumbs from "@/components/Breadcrumbs";
import StatsKpiCard from "@/components/stats/StatsKpiCard";
import StatsPeriodBlock from "@/components/stats/StatsPeriodBlock";
import StatsDonutChart from "@/components/stats/StatsDonutChart";
import StatsBarChart from "@/components/stats/StatsBarChart";
import RegionSelector from "./RegionSelector";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Statistiques de Secteur | Tchop Auto",
  robots: { index: false, follow: false },
};

export default async function AdminStatsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
    redirect("/login");
  }

  const sp = await searchParams;
  const regionIdParam =
    typeof sp.region_id === "string" ? parseInt(sp.region_id, 10) : undefined;

  let regions: Awaited<ReturnType<typeof getRegions>> = [];
  let selectedRegionId: number | undefined;
  let stats;
  let error: string | null = null;

  if (user.role === "super_admin") {
    regions = await getRegions();
    selectedRegionId = regionIdParam ?? regions[0]?.id;
    if (!selectedRegionId) {
      error = "Aucune région disponible.";
    } else {
      const res = await fetchStatsSector(selectedRegionId);
      stats = res.stats;
      error = res.error ?? null;
    }
  } else {
    const res = await fetchStatsSector();
    stats = res.stats;
    error = res.error ?? null;
  }

  // Liens des cartes KPI (scope cohérent avec le compteur affiché)
  const usersHref =
    user.role === "super_admin" && selectedRegionId
      ? `/admin/users?region_id=${selectedRegionId}`
      : "/admin/users";
  const partsHref =
    user.role === "super_admin" && selectedRegionId
      ? `/admin/parts?region_id=${selectedRegionId}`
      : "/admin/parts";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs
        items={[{ label: "Admin", href: "/admin" }, { label: "Stats Secteur" }]}
      />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-foreground">
            Statistiques de Secteur
          </h1>
          {stats && (
            <p className="text-foreground/60 mt-1">
              Région :{" "}
              <strong className="text-foreground">{stats.region.name}</strong>
            </p>
          )}
        </div>

        {user.role === "super_admin" && regions.length > 0 && (
          <RegionSelector regions={regions} selectedId={selectedRegionId} />
        )}
      </div>

      {error && (
        <div className="bg-danger/10 border border-danger/20 text-danger rounded-2xl p-6 text-center font-medium">
          {error}
        </div>
      )}

      {!error && stats && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <StatsKpiCard
              label="Utilisateurs"
              value={stats.total_users}
              icon={Users}
              iconBg="bg-secondary/10"
              iconColor="text-secondary"
              href={usersHref}
            />
            <StatsKpiCard
              label="Pièces"
              value={stats.total_parts}
              icon={Package}
              iconBg="bg-primary/10"
              iconColor="text-primary"
              href={partsHref}
            />
            <StatsKpiCard
              label="Transactions"
              value="—"
              icon={ShoppingCart}
              iconBg="bg-warning/10"
              iconColor="text-warning"
              subtitle="Bientôt disponible"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
            <StatsPeriodBlock period="24h" stats={stats.last_24h} />
            <StatsPeriodBlock period="week" stats={stats.last_week} />
            <StatsPeriodBlock period="month" stats={stats.last_month} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <StatsDonutChart data={stats.by_condition} />
            <StatsBarChart
              title="Répartition par catégorie"
              data={stats.by_category.map((c) => ({
                name: c.category_name,
                value: c.count,
              }))}
              orientation="horizontal"
              color="#ea580c"
            />
          </div>
        </>
      )}
    </div>
  );
}
