import { UserPlus, PackagePlus, ShoppingCart } from "lucide-react";
import { PeriodStats } from "@/types";

const PERIOD_LABELS: Record<"24h" | "week" | "month", string> = {
  "24h": "24 dernières heures",
  week: "Semaine précédente",
  month: "Mois précédent",
};

interface StatsPeriodBlockProps {
  period: "24h" | "week" | "month";
  stats: PeriodStats;
}

export default function StatsPeriodBlock({
  period,
  stats,
}: StatsPeriodBlockProps) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      <h3 className="text-sm font-bold uppercase tracking-wider text-foreground/70 mb-4">
        {PERIOD_LABELS[period]}
      </h3>
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-background rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-foreground/60 mb-1">
            <UserPlus className="w-3.5 h-3.5" /> Users
          </div>
          <p className="text-2xl font-black text-foreground">
            +{stats.new_users}
          </p>
        </div>
        <div className="bg-background rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-foreground/60 mb-1">
            <PackagePlus className="w-3.5 h-3.5" /> Pièces
          </div>
          <p className="text-2xl font-black text-foreground">
            +{stats.new_parts}
          </p>
        </div>
        <div className="bg-background rounded-lg p-3 opacity-60">
          <div className="flex items-center gap-1.5 text-xs font-bold text-foreground/60 mb-1">
            <ShoppingCart className="w-3.5 h-3.5" /> Ventes
          </div>
          <p className="text-2xl font-black text-foreground">—</p>
          <p className="text-[10px] text-foreground/50 mt-0.5">Bientôt</p>
        </div>
      </div>
    </div>
  );
}
