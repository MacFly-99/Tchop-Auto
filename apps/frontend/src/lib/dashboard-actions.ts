"use server";

import { cookies } from "next/headers";
import { DashboardResponse } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getAuthHeader() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) throw new Error("Non authentifié");
  return { Authorization: `Bearer ${token}` };
}

export async function fetchDashboard(): Promise<{
  error?: string;
  dashboard?: DashboardResponse;
}> {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${API_URL}/dashboard`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return {
        error: err.detail || "Erreur lors de la récupération du dashboard",
      };
    }
    return { dashboard: await res.json() };
  } catch {
    return { error: "Vous devez être connecté pour accéder au dashboard." };
  }
}
