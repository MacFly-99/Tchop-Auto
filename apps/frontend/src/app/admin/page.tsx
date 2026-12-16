import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Users, BarChart3, Globe, Shield, Package } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import PurgeCard from "./PurgeCard";

export const metadata = {
  title: "Espace Admin | Auto Tchop",
  robots: { index: false, follow: false },
};

export default async function AdminHubPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
    redirect("/login");
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs items={[{ label: "Admin" }]} />

      <h1 className="text-3xl font-black text-foreground flex items-center gap-3">
        <Shield className="w-8 h-8 text-secondary" /> Espace Admin
      </h1>
      <p className="text-foreground/60 mt-2">
        Pilotez la plateforme Auto Tchop.
      </p>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link
          href="/admin/users"
          className="group bg-card border border-border rounded-2xl p-6 hover:shadow-lg hover:border-secondary transition-all"
        >
          <div className="bg-secondary/10 w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <Users className="w-6 h-6 text-secondary" />
          </div>
          <h2 className="text-lg font-bold text-foreground">
            Gestion des utilisateurs
          </h2>
          <p className="text-sm text-foreground/60 mt-1">
            Créer, modifier et désactiver les comptes.
          </p>
        </Link>

        <Link
          href="/admin/parts"
          className="group bg-card border border-border rounded-2xl p-6 hover:shadow-lg hover:border-secondary transition-all"
        >
          <div className="bg-secondary/10 w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <Package className="w-6 h-6 text-secondary" />
          </div>
          <h2 className="text-lg font-bold text-foreground">
            Gestion des pièces
          </h2>
          <p className="text-sm text-foreground/60 mt-1">
            Consulter et modérer les annonces.
          </p>
        </Link>

        <Link
          href="/admin/stats"
          className="group bg-card border border-border rounded-2xl p-6 hover:shadow-lg hover:border-primary transition-all"
        >
          <div className="bg-primary/10 w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <BarChart3 className="w-6 h-6 text-primary" />
          </div>
          <h2 className="text-lg font-bold text-foreground">Stats Secteur</h2>
          <p className="text-sm text-foreground/60 mt-1">
            Performances de votre région.
          </p>
        </Link>

        {user.role === "super_admin" && (
          <Link
            href="/admin/global-stats"
            className="group bg-card border border-border rounded-2xl p-6 hover:shadow-lg hover:border-primary transition-all"
          >
            <div className="bg-linear-to-br from-orange-500 to-red-600 w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
              <Globe className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-lg font-bold text-foreground">
              Stats Globales
            </h2>
            <p className="text-sm text-foreground/60 mt-1">
              Vision complète de la plateforme.
            </p>
          </Link>
        )}
      </div>

      {user.role === "super_admin" && (
        <div className="mt-12">
          <PurgeCard />
        </div>
      )}
    </div>
  );
}
