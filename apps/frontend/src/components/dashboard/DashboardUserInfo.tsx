import { Mail, MapPin, Shield, Calendar } from "lucide-react";
import { Region, UserRole } from "@/types";

interface DashboardUserInfoProps {
  email: string;
  region: Region | null;
  role: UserRole;
  memberSince: string;
}

const ROLE_LABELS: Record<UserRole, string> = {
  user: "Membre",
  admin: "Administrateur",
  super_admin: "Super Admin",
};

export default function DashboardUserInfo({
  email,
  region,
  role,
  memberSince,
}: DashboardUserInfoProps) {
  return (
    <section className="bg-card border border-border rounded-2xl p-6 shadow-sm">
      <h2 className="text-sm font-bold uppercase tracking-wider text-foreground/70 mb-4">
        Informations du compte
      </h2>
      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex items-start gap-3">
          <Mail className="w-4 h-4 text-foreground/40 mt-0.5 shrink-0" />
          <div className="min-w-0">
            <dt className="text-xs text-foreground/50 uppercase tracking-wider">
              Email
            </dt>
            <dd className="text-sm font-medium text-foreground break-all">
              {email}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-foreground/40 mt-0.5 shrink-0" />
          <div>
            <dt className="text-xs text-foreground/50 uppercase tracking-wider">
              Région
            </dt>
            <dd className="text-sm font-medium text-foreground">
              {region?.name ?? "—"}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Shield className="w-4 h-4 text-foreground/40 mt-0.5 shrink-0" />
          <div>
            <dt className="text-xs text-foreground/50 uppercase tracking-wider">
              Rôle
            </dt>
            <dd className="text-sm font-medium text-foreground">
              {ROLE_LABELS[role]}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Calendar className="w-4 h-4 text-foreground/40 mt-0.5 shrink-0" />
          <div>
            <dt className="text-xs text-foreground/50 uppercase tracking-wider">
              Membre depuis
            </dt>
            <dd className="text-sm font-medium text-foreground">
              {new Date(memberSince).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </dd>
          </div>
        </div>
      </dl>
    </section>
  );
}
