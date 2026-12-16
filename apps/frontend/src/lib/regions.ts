/**
 * Abréviations des noms de régions trop longs pour les charts.
 * Seules les régions dépassant ~15 caractères sont abrégées.
 */
export const SHORT_REGION_NAMES: Record<string, string> = {
  "Île-de-France": "IDF",
  "Auvergne-Rhône-Alpes": "ARA",
  "Provence-Alpes-Côte d'Azur": "PACA",
  "Bourgogne-Franche-Comté": "BFC",
  "Centre-Val de Loire": "CVL",
  "Hauts-de-France": "HDF",
  "Nouvelle-Aquitaine": "NA",
  "Pays de la Loire": "PDL",
};

export function getShortRegionName(name: string): string {
  return SHORT_REGION_NAMES[name] ?? name;
}
