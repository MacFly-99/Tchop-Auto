import Hero from "@/components/Hero";
import { getBrands, getCategories, getParts } from "@/lib/api";
import { Search } from "lucide-react";

// On force le rechargement à chaque requête pour avoir des données fraîches
export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // 1. On "unwrap" la promise pour récupérer les vrais paramètres
  const resolvedSearchParams = await searchParams;

  // 2. On fetch les données nécessaires pour les filtres
  const [brands, categories] = await Promise.all([
    getBrands(),
    getCategories(),
  ]);

  // 3. On fetch les pièces en fonction des filtres de l'URL
  const parts = await getParts(resolvedSearchParams);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Hero brands={brands} categories={categories} />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="mb-6 flex justify-between items-center">
          <p className="text-sm font-medium text-foreground/60">
            <span className="font-bold text-foreground">{parts.length}</span>{" "}
            pièce{parts.length > 1 ? "s" : ""} trouvée
            {parts.length > 1 ? "s" : ""}
          </p>
        </div>

        {/* 4. Si on a des résultats, on affiche la grille. Sinon, l'Empty State. */}
        {parts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {parts.map((part) => (
              <div
                key={part.id}
                className="bg-card border border-border rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
              >
                <div className="aspect-video bg-gray-100 dark:bg-gray-800 relative">
                  {/* Image placeholder en attendant */}
                  <div className="absolute inset-0 flex items-center justify-center text-foreground/20">
                    <Search className="w-12 h-12" />
                  </div>
                </div>
                <div className="p-4 flex flex-col grow">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-md uppercase tracking-wider">
                      {part.condition}
                    </span>
                    <span className="text-lg font-black text-foreground">
                      {part.price.toFixed(2)} €
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-foreground leading-tight mb-1">
                    {part.title}
                  </h3>
                  <p className="text-sm text-foreground/60 mb-4">
                    {part.car_model?.brand?.name} {part.car_model?.name}
                  </p>

                  <div className="mt-auto pt-4 border-t border-border flex justify-between items-center">
                    <span className="text-xs text-foreground/50 flex items-center gap-1">
                      📍 {part.city || "France"}
                    </span>
                    <button className="text-secondary font-bold text-sm hover:underline">
                      Voir l&apos;annonce
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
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
          </div>
        )}
      </section>
    </div>
  );
}
