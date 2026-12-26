import type { Metadata } from "next";
import { Search } from "lucide-react";
import { getBrands, getCategories } from "@/lib/api";
import { getParts, normalizeFilters } from "@/lib/parts";
import Breadcrumbs from "@/components/Breadcrumbs";
import PartCard from "@/components/part/PartCard";
import CatalogueFilters from "./CatalogueFilters";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalogue de pièces auto neuves et d'occasion | Tchop Auto",
  description:
    "Parcourez des milliers de pièces détachées auto neuves et d'occasion. Filtrez par marque, catégorie, état, prix et localisation partout en France.",
  alternates: { canonical: "/catalogue" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "/catalogue",
    siteName: "Tchop Auto",
    title: "Catalogue de pièces auto | Tchop Auto",
    description:
      "Trouvez la pièce qu'il vous faut parmi des milliers de références.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Accueil de Tchop Auto",
      },
    ],
  },
};

export default async function CataloguePage({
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs items={[{ label: "Catalogue" }]} />

      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-black text-foreground uppercase italic tracking-tight">
          Catalogue de pièces
        </h1>
        <p className="text-foreground/60 mt-2">
          Trouvez la pièce qu&apos;il vous faut parmi des milliers de
          références.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <CatalogueFilters
            brands={brands}
            categories={categories}
            currentFilters={filters}
          />
        </aside>

        <section>
          <div className="mb-6 flex justify-between items-center">
            <p className="text-sm font-medium text-foreground/60">
              <span className="font-bold text-foreground">{parts.length}</span>{" "}
              pièce{parts.length > 1 ? "s" : ""} trouvée
              {parts.length > 1 ? "s" : ""}
            </p>
          </div>

          {parts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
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
              <p className="text-foreground/60 max-w-md mx-auto">
                Essayez de modifier vos filtres ou revenez plus tard.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
