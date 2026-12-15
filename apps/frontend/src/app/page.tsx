import { Search } from "lucide-react";
import Hero from "@/components/Hero";
import PartCard from "@/components/part/PartCard";
import { getBrands, getCategories } from "@/lib/api";
import { getParts, normalizeFilters } from "@/lib/parts";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolved = await searchParams;
  const filters = normalizeFilters(resolved);

  const [brands, categories, parts] = await Promise.all([
    getBrands(),
    getCategories(),
    getParts(filters),
  ]);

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

        {parts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {parts.map((part) => (
              <PartCard key={part.id} part={part} />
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
