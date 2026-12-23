import Link from "next/link";
import { LucideIcon, ArrowRight } from "lucide-react";

interface DashboardQuickActionProps {
  href: string;
  label: string;
  icon: LucideIcon;
  primary?: boolean;
}

export default function DashboardQuickAction({
  href,
  label,
  icon: Icon,
  primary = false,
}: DashboardQuickActionProps) {
  if (primary) {
    return (
      <Link
        href={href}
        className="group flex items-center justify-between gap-3 px-5 py-4 rounded-xl bg-linear-to-r from-orange-500 to-red-600 text-white font-bold shadow-md shadow-orange-500/20 hover:opacity-90 transition-all"
      >
        <span className="flex items-center gap-3">
          <Icon className="w-5 h-5" />
          {label}
        </span>
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </Link>
    );
  }
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-3 px-5 py-4 rounded-xl bg-card border border-border text-foreground font-bold hover:border-primary/50 hover:shadow-md transition-all"
    >
      <span className="flex items-center gap-3">
        <Icon className="w-5 h-5 text-primary" />
        {label}
      </span>
      <ArrowRight className="w-4 h-4 text-foreground/40 group-hover:translate-x-1 transition-transform" />
    </Link>
  );
}
