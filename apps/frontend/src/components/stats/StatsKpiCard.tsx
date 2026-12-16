import Link from "next/link";
import { LucideIcon, ChevronRight } from "lucide-react";

interface StatsKpiCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconBg?: string;
  iconColor?: string;
  subtitle?: string;
  /** Si fourni, la carte devient cliquable et pointe vers cette URL */
  href?: string;
}

export default function StatsKpiCard({
  label,
  value,
  icon: Icon,
  iconBg = "bg-primary/10",
  iconColor = "text-primary",
  subtitle,
  href,
}: StatsKpiCardProps) {
  const inner = (
    <div
      className={`bg-card border border-border rounded-2xl p-6 shadow-sm ${
        href
          ? "hover:border-primary/50 hover:shadow-md transition-all h-full"
          : ""
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-foreground/60 flex items-center gap-1">
          {label}
          {href && <ChevronRight className="w-3.5 h-3.5 text-foreground/40" />}
        </span>
        <div className={`${iconBg} p-2 rounded-lg`}>
          <Icon className={`w-4 h-4 ${iconColor}`} />
        </div>
      </div>
      <p className="text-3xl font-black text-foreground">{value}</p>
      {subtitle && (
        <p className="text-xs text-foreground/50 mt-1">{subtitle}</p>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
      >
        {inner}
      </Link>
    );
  }
  return inner;
}
