"use client";

import { useState } from "react";
import { Shield, Info } from "lucide-react";
import { User, Region } from "@/types";
import { assignAdminRegion } from "@/lib/users";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

export default function AssignAdminRegionModal({
  user,
  regions,
  takenRegionIds,
  onClose,
}: {
  user: User;
  regions: Region[];
  takenRegionIds: number[];
  onClose: () => void;
}) {
  const toast = useToast();
  const [isPending, setIsPending] = useState(false);

  const userRegion = user.region;
  const targetRegion = userRegion
    ? (regions.find((r) => r.id === userRegion.id) ?? null)
    : null;
  const isTaken =
    targetRegion !== null && takenRegionIds.includes(targetRegion.id);

  const canPromote = !!targetRegion && !isTaken;

  const handleSubmit = async () => {
    if (!targetRegion) return;
    setIsPending(true);
    const res = await assignAdminRegion(user.id, targetRegion.id);
    setIsPending(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success(
        `${user.full_name || user.email} est désormais admin de ${targetRegion.name}.`,
      );
      onClose();
    }
  };

  return (
    <Modal
      onClose={onClose}
      ariaLabel={`Promouvoir ${user.email} comme admin de région`}
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-secondary/10 p-2.5 rounded-xl">
          <Shield className="w-5 h-5 text-secondary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">
            Promouvoir admin de région
          </h2>
          <p className="text-xs text-foreground/60 mt-0.5">
            {user.full_name || user.email}
          </p>
        </div>
      </div>

      {!targetRegion && (
        <div className="p-3 rounded-lg bg-warning/10 border border-warning/30 text-warning text-sm flex gap-2 mb-4">
          <Info className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            Cet utilisateur n&apos;a pas de région de résidence. Modifiez
            d&apos;abord son profil pour lui en attribuer une.
          </span>
        </div>
      )}

      {targetRegion && isTaken && (
        <div className="p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm flex gap-2 mb-4">
          <Info className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            La région <strong>{targetRegion.name}</strong> est déjà assignée à
            un autre admin. Retirez d&apos;abord l&apos;admin actuel.
          </span>
        </div>
      )}

      {canPromote && (
        <>
          <p className="text-sm text-foreground/80 mb-4">
            <strong>{user.full_name || user.email}</strong> deviendra
            administrateur de la région :
          </p>
          <div className="bg-background border border-border rounded-lg p-4 mb-4 text-center">
            <p className="font-black text-foreground text-lg">
              {targetRegion.name}
            </p>
            <p className="text-xs text-foreground/60 mt-1">
              Il pourra consulter les stats et gérer les utilisateurs de cette
              région.
            </p>
          </div>
        </>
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
          type="button"
          onClick={handleSubmit}
          disabled={!canPromote || isPending}
          className="px-4 py-2 rounded-lg bg-secondary text-white text-sm font-bold hover:bg-secondary/90 transition-colors disabled:opacity-50"
        >
          {isPending ? "Promotion..." : "Promouvoir admin"}
        </button>
      </div>
    </Modal>
  );
}
