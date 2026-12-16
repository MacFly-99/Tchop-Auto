import { MetadataRoute } from "next";
import { getParts } from "@/lib/parts";

export const revalidate = 3600; // régénère le sitemap toutes les heures

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tchop-auto.fr";

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/catalogue`,
      lastModified: new Date(),
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/a-propos`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  let partEntries: MetadataRoute.Sitemap = [];
  try {
    const parts = await getParts();
    partEntries = parts.map((p) => ({
      url: `${baseUrl}/pieces/${p.slug}`,
      lastModified: new Date(p.created_at),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch {
    // API indisponible : on renvoie au moins les pages statiques
  }

  return [...staticEntries, ...partEntries];
}
