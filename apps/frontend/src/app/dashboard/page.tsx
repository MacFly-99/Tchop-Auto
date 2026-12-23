import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Package,
  PackageCheck,
  ShoppingCart,
  Wallet,
  Eye,
  ShoppingBag,
  Plus,
  ArrowRight,
  Calendar,
  MapPin,
  Sparkles,
} from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { fetchDashboard } from "@/lib/dashboard-actions";

import Breadcrumbs from "@/components/Breadcrumbs";
import StatsKpiCard from "@/components/stats/StatsKpiCard";
import DashboardQuickAction from "@/components/dashboard/DashboardQuickAction";
import DashboardRecentPart from "@/components/dashboard/DashboardRecentPart";
import DashboardPlaceholderCard from "@/components/dashboard/DashboardPlaceholderCard";
import DashboardUserInfo from "@/components/dashboard/DashboardUserInfo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mon Dashboard | Tchop Auto",
  robots: { index: false, follow: false },
};

const ROLE_LABELS: Record<string, string> = {
  user: "Membre",
  admin: "Administrateur",
  super_admin: "Super Admin",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { dashboard, error } = await fetchDashboard();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <Breadcrumbs items={[{ label: "Mon Dashboard" }]} />

      {error || !dashboard ? (
        <div className="bg-danger/10 border border-danger/20 text-danger rounded-2xl p-6 text-center font-medium">
          {error || "Dashboard indisponible."}
        </div>
      ) : (
        <>
          {/* Section 1 — Bandeau d'accueil */}
          <header className="bg-linear-to-br from-orange-500 to-red-600 rounded-3xl p-8 sm:p-10 text-white shadow-lg relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none" />
            <div className="relative">
              <p className="text-sm font-bold uppercase tracking-wider text-white/80">
                {ROLE_LABELS[dashboard.role]}
              </p>
              <h1 className="text-3xl sm:text-4xl font-black mt-1">
                Bonjour {dashboard.full_name || dashboard.email}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/90 mt-3">
                {dashboard.region && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" /> {dashboard.region.name}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" /> Membre depuis{" "}
                  {new Date(dashboard.member_since).toLocaleDateString(
                    "fr-FR",
                    { month: "long", year: "numeric" },
                  )}
                </span>
              </div>
            </div>
          </header>

          {/* Section 2 — KPI réels */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsKpiCard
              label="Mes annonces"
              value={dashboard.total_parts}
              icon={Package}
              iconBg="bg-secondary/10"
              iconColor="text-secondary"
              subtitle={`${dashboard.active_parts} active${dashboard.active_parts > 1 ? "s" : ""}`}
            />
            <StatsKpiCard
              label="Annonces actives"
              value={dashboard.active_parts}
              icon={PackageCheck}
              iconBg="bg-green-500/10"
              iconColor="text-green-600"
            />
            <StatsKpiCard
              label="Panier"
              value={dashboard.cart_items_count}
              icon={ShoppingCart}
              iconBg="bg-primary/10"
              iconColor="text-primary"
              subtitle={
                dashboard.cart_total_amount > 0
                  ? `${dashboard.cart_total_amount.toFixed(2)} €`
                  : "Vide"
              }
            />
            <StatsKpiCard
              label="Valeur du stock"
              value={`${dashboard.stock_value.toFixed(2)} €`}
              icon={Wallet}
              iconBg="bg-warning/10"
              iconColor="text-warning"
              subtitle="Annonces actives"
            />
          </section>

          {/* Section 2b — Placeholders stats avancées */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-foreground/60" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-foreground/70">
                Statistiques avancées
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DashboardPlaceholderCard
                label="Vues de mes annonces"
                description="Suivi de performance de vos annonces"
                icon={Eye}
              />
              <DashboardPlaceholderCard
                label="Mes ventes"
                description="Historique des transactions et revenus"
                icon={ShoppingBag}
              />
            </div>
          </section>

          {/* Section 3 — Actions rapides */}
          <section>
            <h2 className="text-sm font-bold uppercase tracking-wider text-foreground/70 mb-4">
              Actions rapides
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <DashboardQuickAction
                href="/vendre"
                label="Vendre une pièce"
                icon={Plus}
                primary
              />
              <DashboardQuickAction
                href="/mes-pieces"
                label="Mes pièces"
                icon={Package}
              />
              <DashboardQuickAction
                href="/panier"
                label="Mon panier"
                icon={ShoppingCart}
              />
            </div>
          </section>

          {/* Section 4 — Dernières annonces */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-foreground/70">
                Mes dernières annonces
              </h2>
              {dashboard.recent_parts.length > 0 && (
                <Link
                  href="/mes-pieces"
                  className="text-xs font-bold text-secondary hover:underline flex items-center gap-1"
                >
                  Voir toutes <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
            {dashboard.recent_parts.length === 0 ? (
              <div className="bg-card border border-border rounded-2xl p-12 text-center">
                <div className="bg-background w-16 h-16 mx-auto rounded-full flex items-center justify-center border border-border mb-4">
                  <Package className="w-8 h-8 text-foreground/30" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">
                  Aucune annonce pour le moment
                </h3>
                <p className="text-foreground/60 mb-6 max-w-md mx-auto">
                  Publiez votre première pièce et commencez à la proposer aux
                  passionnés d&apos;automobile.
                </p>
                <Link
                  href="/vendre"
                  className="inline-flex items-center gap-2 bg-linear-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-lg font-bold shadow-md shadow-orange-500/20 hover:opacity-90 transition-all"
                >
                  <Plus className="w-4 h-4" /> Publier ma première annonce
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {dashboard.recent_parts.map((part) => (
                  <DashboardRecentPart key={part.id} part={part} />
                ))}
              </div>
            )}
          </section>

          {/* Section 5 — Informations du compte */}
          <DashboardUserInfo
            email={dashboard.email}
            region={dashboard.region}
            role={dashboard.role}
            memberSince={dashboard.member_since}
          />
        </>
      )}
    </div>
  );
}
