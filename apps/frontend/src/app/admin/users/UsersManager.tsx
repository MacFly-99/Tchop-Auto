"use client";

import { useState } from "react";
import Link from "next/link";
import { User, UserRole, Region } from "@/types";
import { updateUserRole } from "@/lib/users";
import {
  Plus,
  Trash2,
  Edit,
  KeyRound,
  Shield,
  ShieldOff,
  X as XIcon,
  Info,
} from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import { useToast } from "@/components/ui/Toast";
import UserDetailsModal from "@/components/user/UserDetailsModal";
import CreateUserModal from "@/components/user/CreateUserModal";
import EditUserModal from "@/components/user/EditUserModal";
import DeleteUserModal from "@/components/user/DeleteUserModal";
import ResetPasswordModal from "@/components/user/ResetPasswordModal";
import AssignAdminRegionModal from "@/components/user/AssignAdminRegionModal";
import UnassignAdminRegionModal from "@/components/user/UnassignAdminRegionModal";

const ROLE_HIERARCHY: Record<UserRole, number> = {
  user: 1,
  admin: 2,
  super_admin: 3,
};

export default function UsersManager({
  users,
  currentUser,
  regions,
  regionFilter = null,
}: {
  users: User[];
  currentUser: User;
  regions: Region[];
  regionFilter?: Region | null;
}) {
  const toast = useToast();
  const [detailsUser, setDetailsUser] = useState<User | null>(null);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [resetPasswordTarget, setResetPasswordTarget] = useState<User | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [promoteTarget, setPromoteTarget] = useState<User | null>(null);
  const [demoteTarget, setDemoteTarget] = useState<User | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const isSuperAdmin = currentUser.role === "super_admin";
  const isClassicAdmin = currentUser.role === "admin";
  const adminRegionName =
    currentUser.admin_region?.name ?? currentUser.region?.name ?? null;

  const takenRegionIds = users
    .map((u) => u.admin_region?.id)
    .filter((id): id is number => typeof id === "number");

  const handleRoleChange = async (userId: number, role: UserRole) => {
    const res = await updateUserRole(userId, role);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Rôle mis à jour avec succès.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs
        items={[{ label: "Admin", href: "/admin" }, { label: "Utilisateurs" }]}
      />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-foreground">
            Gestion des Utilisateurs
          </h1>
          <p className="text-foreground/60 mt-1">
            {isClassicAdmin
              ? adminRegionName
                ? `Utilisateurs de votre région : ${adminRegionName}.`
                : "Aucune région assignée à votre compte."
              : regionFilter
                ? `Utilisateurs filtrés sur la région : ${regionFilter.name}.`
                : "Gérez les accès et les rôles de la plateforme."}
          </p>
          {isSuperAdmin && regionFilter && (
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-secondary hover:underline"
            >
              <XIcon className="w-3.5 h-3.5" /> Retirer le filtre (voir toutes
              les régions)
            </Link>
          )}
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="bg-linear-to-r from-orange-500 to-red-600 text-white px-5 py-2.5 rounded-lg font-bold text-sm shadow-md shadow-orange-500/20 hover:opacity-90 transition-all flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" /> Nouvel utilisateur
        </button>
      </div>

      {isClassicAdmin && !adminRegionName && (
        <div className="mb-4 p-3 rounded-lg bg-warning/10 border border-warning/30 text-warning text-sm flex gap-2">
          <Info className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            Aucune région n&apos;est assignée à votre compte admin : vous ne
            pouvez gérer aucun utilisateur. Contactez le Super Admin.
          </span>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-background border-b border-border text-foreground/70 uppercase text-xs font-black tracking-wider">
              <tr>
                <th className="px-6 py-4">Utilisateur</th>
                <th className="px-6 py-4">Rôle</th>
                <th className="px-6 py-4">Région</th>
                <th className="px-6 py-4">Statut</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => {
                const isSelf = u.id === currentUser.id;
                const isTargetSuperAdmin = u.role === "super_admin";

                const canEdit =
                  isSuperAdmin &&
                  (isTargetSuperAdmin
                    ? isSelf
                    : ROLE_HIERARCHY[currentUser.role] >
                      ROLE_HIERARCHY[u.role]);

                const canResetPassword =
                  isClassicAdmin &&
                  !isSelf &&
                  !isTargetSuperAdmin &&
                  ROLE_HIERARCHY[currentUser.role] > ROLE_HIERARCHY[u.role];

                const canChangeRole =
                  isSuperAdmin && !isSelf && !isTargetSuperAdmin;

                const canDelete =
                  isSuperAdmin && !isTargetSuperAdmin && u.is_active && !isSelf;

                const canPromote =
                  isSuperAdmin && !isSelf && u.role === "user" && !!u.region;

                const canDemote =
                  isSuperAdmin &&
                  !isSelf &&
                  u.role === "admin" &&
                  !!u.admin_region;

                return (
                  <tr
                    key={u.id}
                    onClick={() => setDetailsUser(u)}
                    className="hover:bg-background/50 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4">
                      <p className="font-bold text-foreground">
                        {u.full_name || "Sans nom"}
                      </p>
                      <p className="text-foreground/60">{u.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                          u.role === "super_admin"
                            ? "bg-primary/10 text-primary"
                            : u.role === "admin"
                              ? "bg-secondary/10 text-secondary"
                              : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-foreground/70 text-xs">
                      {u.admin_region?.name ?? u.region?.name ?? "—"}
                    </td>
                    <td className="px-6 py-4">
                      {u.is_active ? (
                        <span className="text-green-600 font-medium">
                          Actif
                        </span>
                      ) : (
                        <span className="text-danger font-medium">
                          Désactivé
                        </span>
                      )}
                    </td>
                    <td
                      className="px-6 py-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1.5">
                        {canChangeRole && (
                          <select
                            value={u.role}
                            onChange={(e) =>
                              handleRoleChange(u.id, e.target.value as UserRole)
                            }
                            className="bg-background border border-border text-xs rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-primary outline-none cursor-pointer"
                            aria-label={`Changer le rôle de ${u.email}`}
                          >
                            <option value="user">Utilisateur</option>
                            <option value="admin">Admin</option>
                          </select>
                        )}
                        {canEdit && (
                          <button
                            onClick={() => setEditUser(u)}
                            className="p-2 text-secondary hover:bg-secondary/10 rounded-lg transition-colors"
                            title="Modifier"
                            aria-label={`Modifier ${u.email}`}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                        {canPromote && (
                          <button
                            onClick={() => setPromoteTarget(u)}
                            className="p-2 text-secondary hover:bg-secondary/10 rounded-lg transition-colors"
                            title="Promouvoir admin de région"
                            aria-label={`Promouvoir ${u.email} admin de région`}
                          >
                            <Shield className="w-4 h-4" />
                          </button>
                        )}
                        {canDemote && (
                          <button
                            onClick={() => setDemoteTarget(u)}
                            className="p-2 text-warning hover:bg-warning/10 rounded-lg transition-colors"
                            title="Retirer le rôle admin"
                            aria-label={`Retirer le rôle admin de ${u.email}`}
                          >
                            <ShieldOff className="w-4 h-4" />
                          </button>
                        )}
                        {canResetPassword && (
                          <button
                            onClick={() => setResetPasswordTarget(u)}
                            className="p-2 text-warning hover:bg-warning/10 rounded-lg transition-colors"
                            title="Réinitialiser le mot de passe"
                            aria-label={`Réinitialiser le mot de passe de ${u.email}`}
                          >
                            <KeyRound className="w-4 h-4" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => setDeleteTarget(u)}
                            className="p-2 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                            title="Désactiver"
                            aria-label={`Désactiver ${u.email}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {detailsUser && (
        <UserDetailsModal
          user={detailsUser}
          onClose={() => setDetailsUser(null)}
        />
      )}
      {isCreateOpen && (
        <CreateUserModal
          currentUser={currentUser}
          regions={regions}
          onClose={() => setIsCreateOpen(false)}
        />
      )}
      {editUser && (
        <EditUserModal
          user={editUser}
          currentUser={currentUser}
          regions={regions}
          onClose={() => setEditUser(null)}
        />
      )}
      {resetPasswordTarget && (
        <ResetPasswordModal
          user={resetPasswordTarget}
          onClose={() => setResetPasswordTarget(null)}
        />
      )}
      {deleteTarget && (
        <DeleteUserModal
          user={deleteTarget}
          onClose={() => setDeleteTarget(null)}
        />
      )}
      {promoteTarget && (
        <AssignAdminRegionModal
          user={promoteTarget}
          regions={regions}
          takenRegionIds={takenRegionIds}
          onClose={() => setPromoteTarget(null)}
        />
      )}
      {demoteTarget && (
        <UnassignAdminRegionModal
          user={demoteTarget}
          onClose={() => setDemoteTarget(null)}
        />
      )}
    </div>
  );
}
