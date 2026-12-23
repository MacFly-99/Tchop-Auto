"use client";

import { useState } from "react";
import { createUser } from "@/lib/users";
import { User, Region } from "@/types";
import { UserPlus } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

const inputClass =
  "w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none";

export default function CreateUserModal({
  currentUser,
  regions,
  onClose,
}: {
  currentUser: User;
  regions: Region[];
  onClose: () => void;
}) {
  const toast = useToast();
  const isSuperAdmin = currentUser.role === "super_admin";

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [regionId, setRegionId] = useState("");
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSuperAdmin && !regionId) {
      toast.error(
        "Veuillez sélectionner une région pour le nouvel utilisateur.",
      );
      return;
    }
    setIsPending(true);
    const res = await createUser({
      email,
      full_name: fullName || undefined,
      password,
      role: "user",
      region_id: isSuperAdmin ? parseInt(regionId, 10) : undefined,
    });
    setIsPending(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Utilisateur créé avec succès.");
      onClose();
    }
  };

  return (
    <Modal onClose={onClose} ariaLabel="Créer un nouvel utilisateur">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-secondary/10 p-2.5 rounded-xl">
          <UserPlus className="w-5 h-5 text-secondary" />
        </div>
        <h2 className="text-xl font-bold text-foreground">
          Nouvel utilisateur
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="create-name"
            className="block text-sm font-medium mb-1"
          >
            Nom complet
          </label>
          <input
            id="create-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
            placeholder="Jean Dupont"
          />
        </div>
        <div>
          <label
            htmlFor="create-email"
            className="block text-sm font-medium mb-1"
          >
            Email <span className="text-danger">*</span>
          </label>
          <input
            id="create-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="jean@exemple.fr"
          />
        </div>
        <div>
          <label
            htmlFor="create-password"
            className="block text-sm font-medium mb-1"
          >
            Mot de passe temporaire <span className="text-danger">*</span>
          </label>
          <input
            id="create-password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder="8 caractères minimum"
          />
          <p className="text-xs text-foreground/50 mt-1">
            L&apos;utilisateur pourra le modifier dans ses paramètres.
          </p>
        </div>

        {isSuperAdmin && (
          <div>
            <label
              htmlFor="create-region"
              className="block text-sm font-medium mb-1"
            >
              Région <span className="text-danger">*</span>
            </label>
            <select
              id="create-region"
              required
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              className={inputClass}
            >
              <option value="">— Sélectionnez une région —</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-foreground/50 mt-1">
              L&apos;utilisateur sera rattaché à cette région.
            </p>
          </div>
        )}

        {!isSuperAdmin && (
          <p className="text-xs text-foreground/60 bg-background border border-border rounded-lg p-3">
            L&apos;utilisateur sera automatiquement rattaché à votre région (
            {(currentUser.admin_region?.name || currentUser.region?.name) ??
              "—"}
            ).
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-background transition-colors disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="px-4 py-2 rounded-lg bg-linear-to-r from-orange-500 to-red-600 text-white text-sm font-bold hover:opacity-90 transition-colors disabled:opacity-50"
          >
            {isPending ? "Création..." : "Créer l'utilisateur"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
