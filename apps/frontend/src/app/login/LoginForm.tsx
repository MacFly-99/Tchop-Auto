"use client";

import { useActionState } from "react";
import { loginAction } from "@/lib/auth";
import { Car, Lock, Mail } from "lucide-react";
import Link from "next/link";

export default function LoginForm({ redirectTo }: { redirectTo: string }) {
  const [state, formAction, isPending] = useActionState(loginAction, null);

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-8 bg-card p-8 rounded-2xl border border-border shadow-xl">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 bg-linear-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-orange-500/20">
            <Car className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tight text-foreground">
            Connexion
          </h2>
          <p className="mt-2 text-sm text-foreground/60">
            Accédez à votre espace Tchop Auto
          </p>
        </div>

        <form action={formAction} className="mt-8 space-y-6">
          <input type="hidden" name="redirect" value={redirectTo} />

          {/* Honeypot anti-bot */}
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

          <div className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium mb-1 text-foreground"
              >
                Adresse Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-foreground"
                  placeholder="admin@tchop-auto.fr"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium mb-1 text-foreground"
              >
                Mot de passe
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-foreground"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-linear-to-r from-orange-500 to-red-600 text-white py-3 rounded-lg font-bold hover:opacity-90 transition-all disabled:opacity-50"
          >
            {isPending ? "Connexion en cours..." : "Se connecter"}
          </button>
        </form>

        <p className="text-center text-sm text-foreground/60">
          Pas encore de compte ?{" "}
          <Link
            href="/register"
            className="text-primary font-bold hover:underline"
          >
            S&apos;inscrire
          </Link>
        </p>
      </div>
    </div>
  );
}
