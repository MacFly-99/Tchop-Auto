import { LucideIcon, Clock } from "lucide-react";

interface DashboardPlaceholderCardProps {
  label: string;
  description: string;
  icon: LucideIcon;
}

export default function DashboardPlaceholderCard({
  label,
  description,
  icon: Icon,
}: DashboardPlaceholderCardProps) {
  return (
    <div className="bg-card border border-dashed border-border rounded-2xl p-6 relative opacity-70">
      <span className="absolute top-3 right-3 text-[10px] font-black uppercase tracking-wider bg-foreground/10 text-foreground/60 px-2 py-0.5 rounded flex items-center gap-1">
        <Clock className="w-2.5 h-2.5" /> Bientôt
      </span>
      <div className="bg-foreground/5 w-10 h-10 rounded-lg flex items-center justify-center mb-3">
        <Icon className="w-5 h-5 text-foreground/60" />
      </div>
      <p className="text-sm font-bold text-foreground/70">{label}</p>
      <p className="text-xs text-foreground/50 mt-1">{description}</p>
      <p className="text-3xl font-black text-foreground/30 mt-4">—</p>
    </div>
  );
}
