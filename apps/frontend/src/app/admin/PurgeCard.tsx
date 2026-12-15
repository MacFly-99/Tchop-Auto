"use client";

import { useState } from "react";
import { Trash2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { triggerPurge, PurgeStats } from "@/lib/admin";
import { useToast } from "@/components/ui/Toast";
import Modal from "@/components/ui/Modal";

export default function PurgeCard() {
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [stats, setStats] = useState<PurgeStats | null>(null);

  const handleConfirm = async () => {
    setIsPending(true);
    const res = await triggerPurge();
    setIsPending(false);
    if (res.error) {
      toast.error(res.error);
    } else if (res.stats) {
      setStats(res.stats);
      toast.success("Purge effectuée avec succès.");
    }
  };

  const handleClose = () => {
    setModalOpen(false);
    setStats(null);
  };

  return (
    <>
      <div className="bg-card border border-danger/30 rounded-2xl p-6">
        <div className="flex items-start gap-4">
          <div className="bg-danger/10 p-3 rounded-xl shrink-0">
            <Trash2 className="w-5 h-5 text-danger" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-foreground">
              Purge des données
            </h3>
            <p className="text-sm text-foreground/60 mt-1">
              Supprime définitivement les comptes et annonces supprimés depuis
              plus de 30 jours, ainsi que leurs images (BDD + fichiers). Un job
              automatique tourne chaque nuit à 3h.
            </p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-4 px-4 py-2 rounded-lg bg-danger text-white text-sm font-bold hover:bg-danger/90 transition-colors"
              type="button"
            >
              Lancer la purge manuellement
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <Modal onClose={handleClose} ariaLabel="Confirmer la purge">
          {!stats ? (
            <>
              <div className="flex items-start gap-4 mb-6">
                <div className="bg-danger/10 p-3 rounded-full shrink-0">
                  <AlertTriangle className="w-6 h-6 text-danger" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-danger">
                    Confirmer la purge ?
                  </h2>
                  <p className="text-sm text-foreground/70 mt-2">
                    Toutes les données supprimées depuis plus de{" "}
                    <strong>30 jours</strong> seront définitivement effacées
                    (comptes, annonces, images BDD et fichiers disque). Cette
                    action est{" "}
                    <strong className="text-danger">irréversible</strong>.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={handleClose}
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
                  {isPending ? "Purge en cours..." : "Purger définitivement"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-4 mb-6">
                <div className="bg-green-500/10 p-3 rounded-full shrink-0">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    Purge terminée
                  </h2>
                  <p className="text-sm text-foreground/70 mt-2">
                    Données supprimées définitivement :
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-3 mb-6">
                <StatRow label="Utilisateurs" value={stats.users_purged} />
                <StatRow label="Annonces" value={stats.parts_purged} />
                <StatRow label="Images (BDD)" value={stats.images_purged} />
                <StatRow label="Fichiers (disque)" value={stats.files_purged} />
                {stats.orphan_files_purged > 0 && (
                  <StatRow
                    label="Fichiers orphelins"
                    value={stats.orphan_files_purged}
                  />
                )}
              </dl>

              <div className="flex justify-end">
                <button
                  onClick={handleClose}
                  className="px-4 py-2 rounded-lg bg-linear-to-r from-orange-500 to-red-600 text-white text-sm font-bold hover:opacity-90 transition-colors"
                  type="button"
                >
                  Fermer
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  );
}

function StatRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-background border border-border rounded-lg p-3">
      <dt className="text-xs font-bold uppercase tracking-wider text-foreground/60">
        {label}
      </dt>
      <dd className="text-2xl font-black text-foreground mt-1">{value}</dd>
    </div>
  );
}
