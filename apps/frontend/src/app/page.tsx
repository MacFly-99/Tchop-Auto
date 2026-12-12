import Hero from "@/components/Hero";
import { Search } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Hero />

      {/* Section Résultats / Catalogue */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {/* Compteur de résultats */}
        <div className="mb-6">
          <p className="text-sm font-medium text-foreground/60">
            <span className="font-bold text-foreground">0</span> pièce trouvée
          </p>
        </div>

        {/* Empty State (Aucune pièce) */}
        <div className="flex flex-col items-center justify-center py-20 px-4 bg-card rounded-2xl border border-border shadow-sm text-center">
          <div className="bg-background p-4 rounded-full mb-5 border border-border">
            <Search className="w-10 h-10 text-foreground/30" />
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-2">
            Aucune pièce ne correspond à ta recherche
          </h3>
          <p className="text-foreground/60 mb-8 max-w-md mx-auto">
            Il n&apos;y a pas encore de pièces correspondant à vos critères.
            Essayez de modifier vos filtres ou revenez plus tard.
          </p>
          <button className="bg-secondary text-secondary-foreground px-8 py-3 rounded-lg font-bold hover:bg-secondary/90 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-secondary">
            Voir toutes les pièces
          </button>
        </div>
      </section>
    </div>
  );
}
