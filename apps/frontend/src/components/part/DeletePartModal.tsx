"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { Part } from "@/types";
import { deletePart } from "@/lib/parts-actions";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

export default function DeletePartModal({
  part,
  onClose,
}: {
  part: Part;
  onClose: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState<1 | 2>(1);
  const [isPending, setIsPending] = useState(false);

  const handleConfirm = async () => {
    if (step === 1) {
      setStep(2);
      return;
    }
    setIsPending(true);
    const res = await deletePart(part.id);
    setIsPending(false);
    if (res.error) {
      toast.error(res.error);
      setStep(1);
    } else {
      toast.success("Annonce supprimée.");
      onClose();
      router.refresh();
    }
  };

  return (
    <Modal onClose={onClose} ariaLabel="Confirmer la suppression de l'annonce">
      <div className="flex items-start gap-4">
        <div
          className={`p-3 rounded-full shrink-0 ${
            step === 1 ? "bg-danger/10" : "bg-danger/20"
          }`}
        >
          <AlertTriangle className="w-6 h-6 text-danger" />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-foreground">
            {step === 1 ? "Supprimer cette annonce ?" : "Confirmation finale"}
          </h2>
          {step === 1 ? (
            <p className="text-sm text-foreground/70 mt-2">
              L&apos;annonce <strong>{part.title}</strong> ne sera plus visible
              dans le catalogue. Les photos associées seront retirées.
            </p>
          ) : (
            <p className="text-sm text-foreground/70 mt-2">
              Cette action est{" "}
              <strong className="text-danger">définitive</strong>.
              Confirmez-vous la suppression de cette annonce ?
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={onClose}
          disabled={isPending}
          className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-background transition-colors disabled:opacity-50"
          type="button"
        >
          Annuler
        </button>
        <button
          onClick={handleConfirm}
          disabled={isPending}
          className="px-4 py-2 rounded-lg bg-danger text-white text-sm font-bold hover:bg-danger/90 transition-colors disabled:opacity-50"
          type="button"
        >
          {step === 1
            ? "Continuer"
            : isPending
              ? "Suppression..."
              : "Supprimer l'annonce"}
        </button>
      </div>
    </Modal>
  );
}
