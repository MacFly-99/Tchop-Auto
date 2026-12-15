"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getAuthHeader() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) throw new Error("Non authentifié");
  return { Authorization: `Bearer ${token}` };
}

export interface PurgeStats {
  triggered_by: string;
  cutoff: string;
  retention_days: number;
  users_purged: number;
  parts_purged: number;
  images_purged: number;
  files_purged: number;
  orphan_files_purged: number;
}

export async function triggerPurge(): Promise<{
  error?: string;
  stats?: PurgeStats;
}> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/admin/purge`, {
    method: "POST",
    headers,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la purge" };
  }
  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath("/admin/parts");
  return { stats: await res.json() };
}
