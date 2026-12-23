"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { User } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type LoginState = { error?: string } | null;
export type RegisterState = { error?: string } | null;

function safeInternalPath(value: string | null): string {
  if (!value) return "/";
  if (!value.startsWith("/")) return "/";
  if (value.startsWith("//")) return "/";
  if (value.includes("\\")) return "/";
  return value;
}

async function setAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set("access_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24,
    path: "/",
  });
}

export async function loginAction(
  prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const honeypot = formData.get("website") as string;
  const redirectTo = safeInternalPath(
    (formData.get("redirect") as string | null) ?? null,
  );

  if (honeypot) {
    console.warn("BOT DETECTED via Honeypot (login)");
    return { error: "Une erreur est survenue lors de la connexion." };
  }

  const body = new URLSearchParams({ username: email, password });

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
    await setAuthCookie(data.access_token);
  } catch (err) {
    console.error("Erreur de connexion au serveur:", err);
    return { error: "Impossible de contacter le serveur." };
  }

  redirect(redirectTo);
}

export async function registerAction(
  prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const fullName = formData.get("full_name") as string;
  const address = formData.get("address") as string;
  const postalCode = formData.get("postal_code") as string;
  const city = formData.get("city") as string;
  const country = (formData.get("country") as string) || "France";
  const regionId = formData.get("region_id") as string;
  const honeypot = formData.get("website") as string;

  if (honeypot) {
    console.warn("BOT DETECTED via Honeypot (register)");
    return { error: "Une erreur est survenue lors de l'inscription." };
  }

  if (!regionId) {
    return { error: "Veuillez sélectionner votre région." };
  }

  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        full_name: fullName,
        address,
        postal_code: postalCode,
        city,
        country,
        region_id: parseInt(regionId, 10),
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      if (res.status === 429)
        return { error: "Trop de tentatives. Veuillez patienter 1 minute." };
      const err = await res.json().catch(() => ({}));
      return { error: err.detail || "Erreur lors de l'inscription." };
    }

    const data = await res.json();
    await setAuthCookie(data.access_token);
  } catch (err) {
    console.error("Erreur d'inscription:", err);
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
