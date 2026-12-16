"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { User } from "@/types";
import { adminResetPassword } from "@/lib/users";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

export default function ResetPasswordModal({
  user,
  onClose,
}: {
  user: User;
  onClose: () => void;
}) {
  const toast = useToast();
  const [newPassword, setNewPassword] = useState("");
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    setIsPending(true);
    const res = await adminResetPassword(user.id, newPassword);
    setIsPending(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Mot de passe réinitialisé avec succès.");
      setNewPassword("");
      onClose();
    }
  };

  return (
    <Modal
      onClose={onClose}
      ariaLabel={`Réinitialiser le mot de passe de ${user.email}`}
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-secondary/10 p-2.5 rounded-xl">
          <KeyRound className="w-5 h-5 text-secondary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">
            Réinitialiser le mot de passe
          </h2>
          <p className="text-xs text-foreground/60 mt-0.5">
            {user.full_name || user.email}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="reset-pw" className="block text-sm font-medium mb-1">
            Nouveau mot de passe
          </label>
          <input
            id="reset-pw"
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-danger outline-none"
            placeholder="8 caractères minimum"
          />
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
            className="px-4 py-2 rounded-lg bg-danger text-white text-sm font-bold hover:bg-danger/90 transition-colors disabled:opacity-50"
          >
            {isPending ? "Réinitialisation..." : "Réinitialiser"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
