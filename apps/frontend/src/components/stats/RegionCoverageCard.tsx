import { CheckCircle2, XCircle } from "lucide-react";
import { RegionCoverageItem } from "@/types";

interface RegionCoverageCardProps {
  data: RegionCoverageItem[];
}

export default function RegionCoverageCard({ data }: RegionCoverageCardProps) {
  const coveredCount = data.filter((d) => d.admin !== null).length;

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground/70">
          Couverture régionale
        </h3>
        <span className="text-xs font-bold text-foreground/60">
          {coveredCount} / {data.length} régions couvertes
        </span>
      </div>

      <div className="overflow-x-auto -mx-2">
        <table className="w-full text-sm">
          <thead className="text-xs uppercase tracking-wider text-foreground/60 border-b border-border">
            <tr>
              <th className="text-left py-2 px-2">Région</th>
              <th className="text-left py-2 px-2">Admin secteur</th>
              <th className="text-right py-2 px-2">Pièces</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((r) => (
              <tr key={r.region_id}>
                <td className="py-2.5 px-2 font-medium text-foreground whitespace-nowrap">
                  {r.region_name}
                </td>
                <td className="py-2.5 px-2">
                  {r.admin ? (
                    <span className="flex items-center gap-1.5 text-foreground/80 text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
                      <span className="truncate max-w-45">
                        {r.admin.full_name || r.admin.email}
                      </span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-foreground/50 text-xs italic">
                      <XCircle className="w-3.5 h-3.5 text-foreground/30 shrink-0" />
                      Aucun admin
                    </span>
                  )}
                </td>
                <td className="py-2.5 px-2 text-right font-bold text-foreground">
                  {r.parts_count}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
