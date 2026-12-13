"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { User } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type LoginState = { error?: string } | null;

export async function loginAction(
  prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  // SÉCURITÉ : Honeypot (champ invisible pour les humains)
  const honeypot = formData.get("website") as string;

  // Si le honeypot est rempli, c'est un bot. On renvoie une fausse erreur générique.
  if (honeypot) {
    console.warn("BOT DETECTED via Honeypot");
    return { error: "Une erreur est survenue lors de la connexion." };
  }

  const body = new URLSearchParams({
    username: email,
    password: password,
  });

  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      cache: "no-store",
    });

    if (!res.ok) {
      if (res.status === 401)
        return { error: "Email ou mot de passe incorrect." };
      if (res.status === 429)
        return { error: "Trop de tentatives. Veuillez patienter 1 minute." };
      return { error: "Une erreur est survenue lors de la connexion." };
    }

    const data = await res.json();

    const cookieStore = await cookies();
    cookieStore.set("access_token", data.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });
  } catch (err) {
    console.error("Erreur de connexion au serveur:", err);
    return { error: "Impossible de contacter le serveur." };
  }

  redirect("/");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("access_token");
  redirect("/login");
}

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) return null;

  try {
    const res = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!res.ok) return null;
    return res.json();
  } catch (err) {
    console.error("Erreur:", err);
    return null;
  }
}
