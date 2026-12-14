"use client";

import { User } from "@/types";
import { Mail, Calendar, Shield, User as UserIcon, MapPin } from "lucide-react";
import Modal from "@/components/ui/Modal";

export default function UserDetailsModal({
  user,
  onClose,
}: {
  user: User;
  onClose: () => void;
}) {
  const fullAddress = [
    user.address,
    [user.postal_code, user.city].filter(Boolean).join(" "),
    user.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Modal
      onClose={onClose}
      ariaLabel={`Détails de ${user.full_name || user.email}`}
    >
      <div className="flex items-center gap-4 mb-6">
        <div className="bg-primary/10 p-3 rounded-full">
          <UserIcon className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {user.full_name || "Sans nom"}
          </h2>
          <span
            className={`inline-block mt-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
              user.role === "super_admin"
                ? "bg-primary/10 text-primary"
                : user.role === "admin"
                  ? "bg-secondary/10 text-secondary"
                  : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
            }`}
          >
            {user.role}
          </span>
        </div>
      </div>

      <dl className="space-y-4 text-sm">
        <div className="flex items-start gap-3">
          <Mail className="w-4 h-4 text-foreground/40 mt-0.5 shrink-0" />
          <div>
            <dt className="text-foreground/60 text-xs uppercase tracking-wider">
              Email
            </dt>
            <dd className="font-medium text-foreground break-all">
              {user.email}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-foreground/40 mt-0.5 shrink-0" />
          <div>
            <dt className="text-foreground/60 text-xs uppercase tracking-wider">
              Adresse
            </dt>
            <dd className="font-medium text-foreground">
              {fullAddress || (
                <span className="text-foreground/40 italic">
                  Non renseignée
                </span>
              )}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Calendar className="w-4 h-4 text-foreground/40 mt-0.5 shrink-0" />
          <div>
            <dt className="text-foreground/60 text-xs uppercase tracking-wider">
              Membre depuis
            </dt>
            <dd className="font-medium text-foreground">
              {new Date(user.created_at).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Shield className="w-4 h-4 text-foreground/40 mt-0.5 shrink-0" />
          <div>
            <dt className="text-foreground/60 text-xs uppercase tracking-wider">
              Statut
            </dt>
            <dd
              className={`font-medium ${user.is_active ? "text-green-600" : "text-danger"}`}
            >
              {user.is_active ? "Actif" : "Désactivé"}
            </dd>
          </div>
        </div>
      </dl>
    </Modal>
  );
}
