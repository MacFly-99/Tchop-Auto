import { fetchUsers } from "@/lib/users";
import { getCurrentUser } from "@/lib/auth";
import { getRegions } from "@/lib/api";
import { redirect } from "next/navigation";
import UsersManager from "./UsersManager";

export const metadata = {
  title: "Utilisateurs | Admin Tchop Auto",
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const currentUser = await getCurrentUser();
  if (
    !currentUser ||
    (currentUser.role !== "admin" && currentUser.role !== "super_admin")
  ) {
    redirect("/login");
  }

  const sp = await searchParams;
  const regionIdRaw =
    typeof sp.region_id === "string" ? parseInt(sp.region_id, 10) : undefined;

  // Filtre région : uniquement pour le Super Admin.
  // Admin classique → backend scope automatiquement sur sa région.
  const regionFilterId =
    currentUser.role === "super_admin" && Number.isFinite(regionIdRaw)
      ? regionIdRaw
      : undefined;

  const [users, regions] = await Promise.all([
    fetchUsers(regionFilterId),
    currentUser.role === "super_admin" ? getRegions() : Promise.resolve([]),
  ]);

  const regionFilter = regionFilterId
    ? (regions.find((r) => r.id === regionFilterId) ?? null)
    : null;

  return (
    <UsersManager
      users={users}
      currentUser={currentUser}
      regionFilter={regionFilter}
    />
  );
}
