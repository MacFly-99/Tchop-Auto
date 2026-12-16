import { fetchUsers } from "@/lib/users";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import UsersManager from "./UsersManager";

export const metadata = {
  title: "Utilisateurs | Admin Tchop Auto",
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage() {
  const currentUser = await getCurrentUser();
  if (
    !currentUser ||
    (currentUser.role !== "admin" && currentUser.role !== "super_admin")
  ) {
    redirect("/login");
  }
  const users = await fetchUsers();
  return <UsersManager users={users} currentUser={currentUser} />;
}
