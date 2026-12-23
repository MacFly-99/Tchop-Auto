"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { User, Region } from "@/types";
import {
  updateMyProfile,
  changeMyPassword,
  deleteMyAccount,
} from "@/lib/users";
import {
  User as UserIcon,
  Lock,
  Trash2,
  AlertTriangle,
  MapPin,
} from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";

export default function SettingsClient({
  user,
  regions,
}: {
  user: User;
  regions: Region[];
}) {
  const toast = useToast();
  const [fullName, setFullName] = useState(user.full_name || "");
  const [email, setEmail] = useState(user.email);
  const [address, setAddress] = useState(user.address || "");
  const [postalCode, setPostalCode] = useState(user.postal_code || "");
  const [city, setCity] = useState(user.city || "");
  const [country, setCountry] = useState(user.country || "France");
  const [regionId, setRegionId] = useState(user.region?.id?.toString() || "");
  const [profilePending, setProfilePending] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordPending, setPasswordPending] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const currentRegionId = user.region?.id?.toString() || "";
  const isAdmin = user.role === "admin";
  const wouldDemote =
    isAdmin && regionId !== "" && regionId !== currentRegionId;

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfilePending(true);
    const res = await updateMyProfile({
      full_name: fullName,
      email,
      address,
      postal_code: postalCode,
      city,
      country,
      region_id: regionId ? parseInt(regionId, 10) : undefined,
    });
    setProfilePending(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      if (wouldDemote) {
        toast.warning(
          "Profil mis à jour. Votre rôle admin a été retiré suite au changement de région.",
        );
      } else {
        toast.success("Profil mis à jour avec succès.");
      }
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error(
        "Le nouveau mot de passe doit contenir au moins 8 caractères.",
      );
      return;
    }
    setPasswordPending(true);
    const res = await changeMyPassword({
      current_password: currentPassword,
      new_password: newPassword,
    });
    setPasswordPending(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Mot de passe modifié avec succès.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <Breadcrumbs items={[{ label: "Paramètres" }]} />

      <div>
        <h1 className="text-3xl font-black text-foreground">Paramètres</h1>
        <p className="text-foreground/60 mt-1">
          Gérez vos informations personnelles et votre sécurité.
        </p>
      </div>

      <section className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-secondary/10 p-2.5 rounded-xl">
            <UserIcon className="w-5 h-5 text-secondary" />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            Informations personnelles
          </h2>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-name"
                className="block text-sm font-medium mb-1"
              >
                Nom complet <span className="text-danger">*</span>
              </label>
              <input
                id="settings-name"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                placeholder="Votre nom"
              />
            </div>
            <div>
              <label
                htmlFor="settings-email"
                className="block text-sm font-medium mb-1"
              >
                Adresse email <span className="text-danger">*</span>
              </label>
              <input
                id="settings-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <MapPin className="w-4 h-4 text-secondary" />
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Localisation
            </h3>
          </div>

          <div>
            <label
              htmlFor="settings-address"
              className="block text-sm font-medium mb-1"
            >
              Adresse{" "}
              <span className="text-xs font-normal text-foreground/50">
                (optionnel)
              </span>
            </label>
            <input
              id="settings-address"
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
                htmlFor="settings-postal"
                className="block text-sm font-medium mb-1"
              >
                Code postal <span className="text-danger">*</span>
              </label>
              <input
                id="settings-postal"
                type="text"
                required
                pattern="\d{5}"
                maxLength={5}
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                placeholder="75001"
              />
            </div>
            <div>
              <label
                htmlFor="settings-city"
                className="block text-sm font-medium mb-1"
              >
                Ville <span className="text-danger">*</span>
              </label>
              <input
                id="settings-city"
                type="text"
                required
                minLength={2}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
                placeholder="Paris"
              />
            </div>
            <div>
              <label
                htmlFor="settings-country"
                className="block text-sm font-medium mb-1"
              >
                Pays <span className="text-danger">*</span>
              </label>
              <input
                id="settings-country"
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="settings-region"
              className="block text-sm font-medium mb-1"
            >
              Région de résidence <span className="text-danger">*</span>
            </label>
            <select
              id="settings-region"
              required
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            >
              <option value="">— Sélectionnez votre région —</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-foreground/50 mt-1">
              Requise pour être promu admin de région par le Super Admin.
            </p>
            {wouldDemote && (
              <div className="mt-3 p-3 rounded-lg bg-warning/10 border border-warning/30 text-warning text-xs flex gap-2">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>
                  Vous êtes actuellement admin de{" "}
                  <strong>{user.admin_region?.name}</strong>. Changer de région
                  va <strong>immédiatement retirer votre rôle admin</strong> et
                  libérer cette région pour un autre admin.
                </span>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={profilePending}
              className="px-5 py-2.5 rounded-lg bg-linear-to-r from-orange-500 to-red-600 text-white text-sm font-bold hover:opacity-90 transition-colors disabled:opacity-50"
            >
              {profilePending ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </section>

      <section className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-secondary/10 p-2.5 rounded-xl">
            <Lock className="w-5 h-5 text-secondary" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Mot de passe</h2>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="settings-current-pw"
              className="block text-sm font-medium mb-1"
            >
              Mot de passe actuel
            </label>
            <input
              id="settings-current-pw"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="settings-new-pw"
              className="block text-sm font-medium mb-1"
            >
              Nouveau mot de passe
            </label>
            <input
              id="settings-new-pw"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
              placeholder="8 caractères minimum"
            />
          </div>
          <div>
            <label
              htmlFor="settings-confirm-pw"
              className="block text-sm font-medium mb-1"
            >
              Confirmer le nouveau mot de passe
            </label>
            <input
              id="settings-confirm-pw"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={passwordPending}
              className="px-5 py-2.5 rounded-lg bg-secondary text-white text-sm font-bold hover:bg-secondary/90 transition-colors disabled:opacity-50"
            >
              {passwordPending ? "Modification..." : "Changer le mot de passe"}
            </button>
          </div>
        </form>
      </section>

      {user.role !== "super_admin" && (
        <section className="bg-card border border-danger/30 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-danger/10 p-2.5 rounded-xl">
              <Trash2 className="w-5 h-5 text-danger" />
            </div>
            <h2 className="text-xl font-bold text-danger">Zone de danger</h2>
          </div>
          <p className="text-sm text-foreground/60 mb-4">
            La suppression de votre compte est définitive. Vous ne pourrez plus
            vous connecter et vos données personnelles seront effacées
            conformément à la réglementation.
          </p>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="px-5 py-2.5 rounded-lg bg-danger text-white text-sm font-bold hover:bg-danger/90 transition-colors"
          >
            Supprimer mon compte
          </button>
        </section>
      )}

      {showDeleteModal && (
        <DeleteMyAccountModal onClose={() => setShowDeleteModal(false)} />
      )}
    </div>
  );
}

function DeleteMyAccountModal({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2);
      return;
    }
    setIsPending(true);
    const res = await deleteMyAccount(password);
    setIsPending(false);
    if (res.error) {
      toast.error(res.error);
      setStep(1);
    } else {
      toast.success("Votre compte a été supprimé. À bientôt !");
      router.refresh();
      router.push("/login");
    }
  };

  return (
    <Modal onClose={onClose} ariaLabel="Supprimer mon compte">
      <div className="flex items-start gap-4 mb-6">
        <div className="bg-danger/10 p-3 rounded-full shrink-0">
          <AlertTriangle className="w-6 h-6 text-danger" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-danger">
            {step === 1 ? "Supprimer votre compte ?" : "Confirmation finale"}
          </h2>
          <p className="text-sm text-foreground/70 mt-2">
            {step === 1
              ? "Cette action est définitive. Votre compte sera supprimé et vous ne pourrez plus vous connecter."
              : "Entrez votre mot de passe pour confirmer la suppression définitive de votre compte."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="delete-account-pw"
            className="block text-sm font-medium mb-1"
          >
            Mot de passe
          </label>
          <input
            id="delete-account-pw"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-danger outline-none"
          />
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
            type="submit"
            disabled={isPending}
            className="px-4 py-2 rounded-lg bg-danger text-white text-sm font-bold hover:bg-danger/90 transition-colors disabled:opacity-50"
          >
            {step === 1
              ? "Continuer"
              : isPending
                ? "Suppression..."
                : "Supprimer mon compte"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
