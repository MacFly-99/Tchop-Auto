"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { User } from "@/types";
import { unassignAdminRegion } from "@/lib/users";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

export default function UnassignAdminRegionModal({
  user,
  onClose,
}: {
  user: User;
  onClose: () => void;
}) {
  const toast = useToast();
  const [isPending, setIsPending] = useState(false);

  const handleConfirm = async () => {
    setIsPending(true);
    const res = await unassignAdminRegion(user.id);
    setIsPending(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Rôle admin retiré. La région est libérée.");
      onClose();
    }
  };

  return (
    <Modal
      onClose={onClose}
      ariaLabel={`Retirer le rôle admin de ${user.email}`}
    >
      <div className="flex items-start gap-4 mb-6">
        <div className="bg-danger/10 p-3 rounded-full shrink-0">
          <AlertTriangle className="w-6 h-6 text-danger" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">
            Retirer le rôle admin ?
          </h2>
          <p className="text-sm text-foreground/70 mt-2">
            <strong>{user.full_name || user.email}</strong> ne sera plus admin
            de la région <strong>{user.admin_region?.name ?? "—"}</strong>. La
            région sera libérée pour un autre admin. L&apos;utilisateur
            redevient un utilisateur standard.
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-background transition-colors disabled:opacity-50"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isPending}
          className="px-4 py-2 rounded-lg bg-danger text-white text-sm font-bold hover:bg-danger/90 transition-colors disabled:opacity-50"
        >
          {isPending ? "Rétrogradation..." : "Retirer le rôle admin"}
        </button>
      </div>
    </Modal>
  );
}
