"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Car, Mail, Lock, User as UserIcon, MapPin } from "lucide-react";
import { Region } from "@/types";
import { registerAction, RegisterState } from "@/lib/auth";

const inputClass =
  "w-full px-3 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all text-foreground";

export default function RegisterForm({ regions }: { regions: Region[] }) {
  const [state, formAction, isPending] = useActionState<
    RegisterState,
    FormData
  >(registerAction, null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const passwordsValid = password.length >= 8 && password === confirm;
  const passwordsMismatch = confirm.length > 0 && password !== confirm;
  const passwordTooShort = password.length > 0 && password.length < 8;

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-2xl space-y-8 bg-card p-8 rounded-2xl border border-border shadow-xl">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 bg-linear-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-orange-500/20">
            <Car className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tight text-foreground">
            Inscription
          </h2>
          <p className="mt-2 text-sm text-foreground/60">
            Créez votre compte Tchop Auto
          </p>
        </div>

        <form action={formAction} className="space-y-5">
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website">
              Ne pas remplir ce champ si vous êtes un humain
            </label>
            <input
              type="text"
              id="website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          {state?.error && (
            <div className="p-3 bg-danger/10 border border-danger/20 text-danger text-sm rounded-lg text-center font-medium">
              {state.error}
            </div>
          )}

          <div>
            <label
              htmlFor="full_name"
              className="block text-sm font-medium mb-1"
            >
              Nom complet <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
              <input
                id="full_name"
                name="full_name"
                type="text"
                required
                minLength={2}
                className={`${inputClass} pl-10`}
                placeholder="Jean Dupont"
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1">
              Adresse email <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
              <input
                id="email"
                name="email"
                type="email"
                required
                className={`${inputClass} pl-10`}
                placeholder="jean@exemple.fr"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium mb-1"
              >
                Mot de passe <span className="text-danger">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass} pl-10`}
                  placeholder="8 caractères minimum"
                />
              </div>
              {passwordTooShort && (
                <p className="text-xs text-danger mt-1">8 caractères minimum</p>
              )}
            </div>
            <div>
              <label
                htmlFor="password_confirm"
                className="block text-sm font-medium mb-1"
              >
                Confirmer <span className="text-danger">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
                <input
                  id="password_confirm"
                  name="password_confirm"
                  type="password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={`${inputClass} pl-10`}
                  placeholder="Confirmer le mot de passe"
                />
              </div>
              {passwordsMismatch && (
                <p className="text-xs text-danger mt-1">
                  Les mots de passe ne correspondent pas
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <MapPin className="w-4 h-4 text-secondary" />
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Localisation
            </h3>
          </div>

          <div>
            <label htmlFor="address" className="block text-sm font-medium mb-1">
              Adresse{" "}
              <span className="text-xs font-normal text-foreground/50">
                (optionnel)
              </span>
            </label>
            <input
              id="address"
              name="address"
              type="text"
              className={inputClass}
              placeholder="12 rue de la République"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="postal_code"
                className="block text-sm font-medium mb-1"
              >
                Code postal <span className="text-danger">*</span>
              </label>
              <input
                id="postal_code"
                name="postal_code"
                type="text"
                required
                pattern="\d{5}"
                maxLength={5}
                className={inputClass}
                placeholder="75001"
              />
            </div>
            <div>
              <label htmlFor="city" className="block text-sm font-medium mb-1">
                Ville <span className="text-danger">*</span>
              </label>
              <input
                id="city"
                name="city"
                type="text"
                required
                minLength={2}
                className={inputClass}
                placeholder="Paris"
              />
            </div>
            <div>
              <label
                htmlFor="country"
                className="block text-sm font-medium mb-1"
              >
                Pays
              </label>
              <input
                id="country"
                name="country"
                type="text"
                defaultValue="France"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="region_id"
              className="block text-sm font-medium mb-1"
            >
              Région <span className="text-danger">*</span>
            </label>
            <select
              id="region_id"
              name="region_id"
              required
              defaultValue=""
              className={inputClass}
            >
              <option value="">— Sélectionnez votre région —</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-foreground/50 mt-1">
              Votre région détermine les annonces et utilisateurs que vous
              pourrez consulter et contacter.
            </p>
          </div>

          <button
            type="submit"
            disabled={isPending || !passwordsValid}
            className="w-full bg-linear-to-r from-orange-500 to-red-600 text-white py-3 rounded-lg font-bold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? "Création en cours..." : "Créer mon compte"}
          </button>
        </form>

        <p className="text-center text-sm text-foreground/60">
          Déjà un compte ?{" "}
          <Link
            href="/login"
            className="text-primary font-bold hover:underline"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
