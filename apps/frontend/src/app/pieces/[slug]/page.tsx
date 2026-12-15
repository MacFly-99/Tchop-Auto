import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin, Package } from "lucide-react";
import { getPartBySlug, getUploadUrl } from "@/lib/parts";
import Breadcrumbs from "@/components/Breadcrumbs";
import PartGallery from "@/components/part/PartGallery";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://car-palace.fr";

const conditionLabels: Record<string, string> = {
  origine: "Origine",
  adaptable: "Adaptable",
  occasion: "Occasion",
  reconditionne: "Reconditionné",
};

const conditionSchemaMap: Record<string, string> = {
  origine: "https://schema.org/NewCondition",
  adaptable: "https://schema.org/NewCondition",
  occasion: "https://schema.org/UsedCondition",
  reconditionne: "https://schema.org/RefurbishedCondition",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const part = await getPartBySlug(slug);
  if (!part) return { title: "Pièce introuvable | Car Palace" };

  const brandName = part.car_model?.brand?.name || "";
  const modelName = part.car_model?.name || "";
  const title = `${part.title} - ${brandName} ${modelName}`.trim();
  const description = part.description.slice(0, 160);
  const canonical = `${siteUrl}/pieces/${part.slug}`;

  const primary = part.images?.find((i) => i.is_primary) || part.images?.[0];
  const imageUrl = primary
    ? getUploadUrl(primary.url)
    : `${siteUrl}/og-image.jpg`;

  return {
    title: `${title} | Car Palace`,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      url: canonical,
      siteName: "Car Palace",
      title,
      description,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: part.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function PartDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const part = await getPartBySlug(slug);
  if (!part) notFound();

  const brandName = part.car_model?.brand?.name || "";
  const modelName = part.car_model?.name || "";
  const canonical = `${siteUrl}/pieces/${part.slug}`;

  const imageUrls =
    part.images && part.images.length > 0
      ? part.images.map((img) => getUploadUrl(img.url))
      : [`${siteUrl}/og-image.jpg`];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: part.title,
    description: part.description,
    sku: `part-${part.id}`,
    category: part.category.name,
    brand: { "@type": "Brand", name: brandName || "Car Palace" },
    image: imageUrls,
    offers: {
      "@type": "Offer",
      url: canonical,
      priceCurrency: "EUR",
      price: part.price.toFixed(2),
      availability:
        part.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition:
        conditionSchemaMap[part.condition] ||
        "https://schema.org/UsedCondition",
      seller: { "@type": "Organization", name: "Car Palace" },
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: "Catalogue", href: "/catalogue" },
          {
            label: part.category.name,
            href: `/catalogue?category_id=${part.category.id}`,
          },
          { label: part.title },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        <PartGallery images={part.images || []} alt={part.title} />

        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-md uppercase tracking-wider">
              {conditionLabels[part.condition] || part.condition}
            </span>
            <span className="text-xs font-medium text-foreground/60">
              {part.category.name}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-foreground leading-tight mb-3">
            {part.title}
          </h1>

          <p className="text-lg text-foreground/70 mb-6">
            {brandName} {modelName}
          </p>

          <div className="flex items-baseline gap-2 mb-6">
            <span className="text-4xl font-black text-foreground">
              {part.price.toFixed(2)} €
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-foreground/60 mb-6 pb-6 border-b border-border">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {part.city || "France"}
              {part.region ? `, ${part.region}` : ""}
            </span>
            <span className="flex items-center gap-1.5">
              <Package className="w-4 h-4" />
              {part.stock > 0 ? `${part.stock} en stock` : "Rupture"}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {new Date(part.created_at).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          <div className="text-foreground/80 whitespace-pre-line mb-8 leading-relaxed">
            {part.description}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              disabled
              className="flex-1 bg-linear-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-lg font-bold shadow-md shadow-orange-500/20 opacity-60 cursor-not-allowed"
              title="Messagerie bientôt disponible"
              type="button"
            >
              Contacter le vendeur
            </button>
            <Link
              href="/catalogue"
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-card border-2 border-foreground/30 text-foreground font-bold hover:border-foreground/60 hover:shadow-md transition-all shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Retour au catalogue
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
