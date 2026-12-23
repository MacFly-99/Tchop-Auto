"use client";

import { useState } from "react";
import { updateUser, adminResetPassword } from "@/lib/users";
import { User, Region } from "@/types";
import { Edit, Lock, AlertTriangle } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

export default function EditUserModal({
  user,
  currentUser,
  regions,
  onClose,
}: {
  user: User;
  currentUser: User;
  regions: Region[];
  onClose: () => void;
}) {
  const toast = useToast();
  const isSelf = user.id === currentUser.id;

  const [fullName, setFullName] = useState(user.full_name || "");
  const [email, setEmail] = useState(user.email);
  const [address, setAddress] = useState(user.address || "");
  const [postalCode, setPostalCode] = useState(user.postal_code || "");
  const [city, setCity] = useState(user.city || "");
  const [country, setCountry] = useState(user.country || "France");
  const [regionId, setRegionId] = useState(user.region?.id?.toString() || "");
  const [isPending, setIsPending] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [resetPending, setResetPending] = useState(false);

  const currentRegionId = user.region?.id?.toString() || "";
  const isAdmin = user.role === "admin";
  const wouldDemote =
    isAdmin &&
    regionId !== "" &&
    regionId !== currentRegionId &&
    user.admin_region !== null &&
    user.admin_region !== undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    const res = await updateUser(user.id, {
      full_name: fullName || undefined,
      email,
      address,
      postal_code: postalCode,
      city,
      country,
      region_id: regionId ? parseInt(regionId, 10) : undefined,
    });
    setIsPending(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      if (wouldDemote) {
        toast.warning(
          `${user.full_name || user.email} a été rétrogradé en utilisateur suite au changement de région.`,
        );
      } else {
        toast.success("Profil mis à jour avec succès.");
      }
      onClose();
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    setResetPending(true);
    const res = await adminResetPassword(user.id, newPassword);
    setResetPending(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Mot de passe réinitialisé avec succès.");
      setNewPassword("");
    }
  };

  return (
    <Modal onClose={onClose} maxWidth="lg" ariaLabel="Modifier l'utilisateur">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-secondary/10 p-2.5 rounded-xl">
          <Edit className="w-5 h-5 text-secondary" />
        </div>
        <h2 className="text-xl font-bold text-foreground">
          {isSelf ? "Modifier mon compte" : "Modifier l'utilisateur"}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="edit-name"
              className="block text-sm font-medium mb-1"
            >
              Nom complet
            </label>
            <input
              id="edit-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="edit-email"
              className="block text-sm font-medium mb-1"
            >
              Email
            </label>
            <input
              id="edit-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="edit-address"
            className="block text-sm font-medium mb-1"
          >
            Adresse
          </label>
          <input
            id="edit-address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            placeholder="12 rue de la République"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="edit-postal"
              className="block text-sm font-medium mb-1"
            >
              Code postal
            </label>
            <input
              id="edit-postal"
              type="text"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="edit-city"
              className="block text-sm font-medium mb-1"
            >
              Ville
            </label>
            <input
              id="edit-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="edit-country"
              className="block text-sm font-medium mb-1"
            >
              Pays
            </label>
            <input
              id="edit-country"
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="edit-region"
            className="block text-sm font-medium mb-1"
          >
            Région de résidence
          </label>
          <select
            id="edit-region"
            value={regionId}
            onChange={(e) => setRegionId(e.target.value)}
            className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
          >
            <option value="">— Aucune —</option>
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <p className="text-xs text-foreground/50 mt-1">
            Requise pour promouvoir l&apos;utilisateur en admin de région.
          </p>
          {wouldDemote && (
            <div className="mt-3 p-3 rounded-lg bg-warning/10 border border-warning/30 text-warning text-xs flex gap-2">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>
                Cet utilisateur est admin de{" "}
                <strong>{user.admin_region?.name}</strong>. Changer sa région va{" "}
                <strong>immédiatement retirer son rôle admin</strong> et libérer
                cette région.
              </span>
            </div>
          )}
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
            {isPending ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </form>

      {!isSelf && (
        <>
          <div className="border-t border-border my-6"></div>

          <div className="flex items-center gap-3 mb-4">
            <div className="bg-danger/10 p-2 rounded-lg">
              <Lock className="w-4 h-4 text-danger" />
            </div>
            <h3 className="text-sm font-bold text-foreground">
              Réinitialiser le mot de passe
            </h3>
          </div>

          <form onSubmit={handleResetPassword} className="space-y-3">
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-danger outline-none"
              placeholder="Nouveau mot de passe (8 car. min)"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={resetPending}
                className="px-4 py-2 rounded-lg bg-danger text-white text-sm font-bold hover:bg-danger/90 transition-colors disabled:opacity-50"
              >
                {resetPending ? "Réinitialisation..." : "Réinitialiser"}
              </button>
            </div>
          </form>
        </>
      )}

      {isSelf && (
        <p className="mt-6 text-xs text-foreground/60 bg-background border border-border rounded-lg p-3">
          Pour changer votre propre mot de passe, rendez-vous dans{" "}
          <span className="font-bold text-foreground">Paramètres</span>.
        </p>
      )}
    </Modal>
  );
}
