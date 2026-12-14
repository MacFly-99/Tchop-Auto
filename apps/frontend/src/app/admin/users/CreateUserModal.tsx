"use client";

import { useState } from "react";
import { createUser } from "@/lib/users";
import { User, UserRole } from "@/types";
import { UserPlus } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

export default function CreateUserModal({
  currentUser,
  onClose,
}: {
  currentUser: User;
  onClose: () => void;
}) {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [isPending, setIsPending] = useState(false);

  const allowedRoles: UserRole[] =
    currentUser.role === "super_admin" ? ["user", "admin"] : ["user"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    const res = await createUser({
      email,
      full_name: fullName || undefined,
      password,
      role,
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
            className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            placeholder="Jean Dupont"
          />
        </div>
        <div>
          <label
            htmlFor="create-email"
            className="block text-sm font-medium mb-1"
          >
            Email
          </label>
          <input
            id="create-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            placeholder="jean@exemple.fr"
          />
        </div>
        <div>
          <label
            htmlFor="create-password"
            className="block text-sm font-medium mb-1"
          >
            Mot de passe temporaire
          </label>
          <input
            id="create-password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            placeholder="8 caractères minimum"
          />
          <p className="text-xs text-foreground/50 mt-1">
            L&apos;utilisateur pourra le modifier dans ses paramètres.
          </p>
        </div>
        <div>
          <label
            htmlFor="create-role"
            className="block text-sm font-medium mb-1"
          >
            Rôle
          </label>
          <select
            id="create-role"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
          >
            {allowedRoles.map((r) => (
              <option key={r} value={r}>
                {r === "user"
                  ? "Utilisateur"
                  : r === "admin"
                    ? "Administrateur"
                    : "Super Admin"}
              </option>
            ))}
          </select>
        </div>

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
