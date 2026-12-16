import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Users, Package, ShoppingCart } from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { fetchStatsGlobal } from "@/lib/stats-actions";
import { getShortRegionName } from "@/lib/regions";

import Breadcrumbs from "@/components/Breadcrumbs";
import StatsKpiCard from "@/components/stats/StatsKpiCard";
import StatsPeriodBlock from "@/components/stats/StatsPeriodBlock";
import StatsDonutChart from "@/components/stats/StatsDonutChart";
import StatsBarChart from "@/components/stats/StatsBarChart";
import RegionCoverageCard from "@/components/stats/RegionCoverageCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Statistiques Globales | Tchop Auto",
  robots: { index: false, follow: false },
};

export default async function GlobalStatsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "super_admin") {
    redirect("/login");
  }

  const { stats, error } = await fetchStatsGlobal();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs
        items={[
          { label: "Admin", href: "/admin" },
          { label: "Stats Globales" },
        ]}
      />

      <div className="mb-8">
        <h1 className="text-3xl font-black text-foreground">
          Statistiques Globales
        </h1>
        <p className="text-foreground/60 mt-1">
          Vision complète de la plateforme Tchop Auto.
        </p>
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
              href="/admin/users"
            />
            <StatsKpiCard
              label="Pièces"
              value={stats.total_parts}
              icon={Package}
              iconBg="bg-primary/10"
              iconColor="text-primary"
              href="/admin/parts"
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <StatsBarChart
              title="Top 5 régions"
              data={stats.top_regions.map((r) => ({
                name: getShortRegionName(r.region_name),
                value: r.count,
              }))}
              orientation="vertical"
              color="#2563eb"
              emptyMessage="Aucune pièce géolocalisée"
            />
            <RegionCoverageCard data={stats.region_coverage} />
          </div>
        </>
      )}
    </div>
  );
}
