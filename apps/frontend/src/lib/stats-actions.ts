"use server";

import { cookies } from "next/headers";
import { StatsGlobalResponse, StatsSectorResponse } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getAuthHeader() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) throw new Error("Non authentifié");
  return { Authorization: `Bearer ${token}` };
}

export async function fetchStatsSector(
  regionId?: number,
): Promise<{ error?: string; stats?: StatsSectorResponse }> {
  try {
    const headers = await getAuthHeader();
    const url = regionId
      ? `${API_URL}/admin/stats/sector?region_id=${regionId}`
      : `${API_URL}/admin/stats/sector`;
    const res = await fetch(url, { headers, cache: "no-store" });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return {
        error: err.detail || "Erreur lors de la récupération des statistiques",
      };
    }
    return { stats: await res.json() };
  } catch {
    return {
      error: "Vous devez être connecté pour consulter les statistiques.",
    };
  }
}

export async function fetchStatsGlobal(): Promise<{
  error?: string;
  stats?: StatsGlobalResponse;
}> {
  try {
    const headers = await getAuthHeader();
    const res = await fetch(`${API_URL}/admin/stats/global`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return {
        error: err.detail || "Erreur lors de la récupération des statistiques",
      };
    }
    return { stats: await res.json() };
  } catch {
    return {
      error: "Vous devez être connecté pour consulter les statistiques.",
    };
  }
}
