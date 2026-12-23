"use server";

import { cookies } from "next/headers";
import { User, UserRole } from "@/types";
import { revalidatePath } from "next/cache";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getAuthHeader() {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) throw new Error("Non authentifié");
  return { Authorization: `Bearer ${token}` };
}

export async function fetchUsers(regionId?: number): Promise<User[]> {
  const headers = await getAuthHeader();
  const qs = regionId ? `?region_id=${regionId}` : "";
  const res = await fetch(`${API_URL}/users${qs}`, {
    headers,
    cache: "no-store",
  });
  if (!res.ok)
    throw new Error("Erreur lors de la récupération des utilisateurs");
  return res.json();
}

export async function createUser(data: {
  email: string;
  full_name?: string;
  password: string;
  role: UserRole;
  region_id?: number;
}): Promise<{ error?: string; user?: User }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/users`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la création" };
  }
  revalidatePath("/admin/users");
  return { user: await res.json() };
}

export async function updateUser(
  userId: number,
  data: {
    full_name?: string;
    email?: string;
    address?: string;
    postal_code?: string;
    city?: string;
    country?: string;
    region_id?: number;
  },
): Promise<{ error?: string; user?: User }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/users/${userId}`, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la modification" };
  }
  revalidatePath("/admin/users");
  revalidatePath("/", "layout");
  return { user: await res.json() };
}

export async function updateUserRole(
  userId: number,
  role: UserRole,
): Promise<{ error?: string }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/users/${userId}/role`, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ role }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors du changement de rôle" };
  }
  revalidatePath("/admin/users");
  return {};
}

export async function assignAdminRegion(
  userId: number,
  regionId: number,
): Promise<{ error?: string; user?: User }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/users/${userId}/admin-region`, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ region_id: regionId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la promotion" };
  }
  revalidatePath("/admin/users");
  revalidatePath("/", "layout");
  return { user: await res.json() };
}

export async function unassignAdminRegion(
  userId: number,
): Promise<{ error?: string; user?: User }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/users/${userId}/admin-region`, {
    method: "DELETE",
    headers,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la rétrogradation" };
  }
  revalidatePath("/admin/users");
  revalidatePath("/", "layout");
  return { user: await res.json() };
}

export async function adminResetPassword(
  userId: number,
  newPassword: string,
): Promise<{ error?: string }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/users/${userId}/reset-password`, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ new_password: newPassword }),
  });
  if (res.status === 204) return {};
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la réinitialisation" };
  }
  return {};
}

export async function deleteUser(userId: number): Promise<{ error?: string }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/users/${userId}`, {
    method: "DELETE",
    headers,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la suppression" };
  }
  revalidatePath("/admin/users");
  return {};
}

export async function updateMyProfile(data: {
  full_name?: string;
  email?: string;
  address?: string;
  postal_code?: string;
  city?: string;
  country?: string;
  region_id?: number;
}): Promise<{ error?: string }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/users/me`, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la mise à jour du profil" };
  }
  revalidatePath("/", "layout");
  return {};
}

export async function changeMyPassword(data: {
  current_password: string;
  new_password: string;
}): Promise<{ error?: string }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/users/me/password`, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (res.status === 204) return {};
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors du changement de mot de passe" };
  }
  return {};
}

export async function deleteMyAccount(
  password: string,
): Promise<{ error?: string }> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_URL}/users/me`, {
    method: "DELETE",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (res.status === 204) {
    const cookieStore = await cookies();
    cookieStore.delete("access_token");
    return {};
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { error: err.detail || "Erreur lors de la suppression du compte" };
  }
  return {};
}
