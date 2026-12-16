"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Edit,
  Trash2,
  ExternalLink,
  ShieldAlert,
  Package,
  X as XIcon,
  Info,
} from "lucide-react";
import { Brand, Category, CarModel, PartAdmin, Region, User } from "@/types";
import PartDetailsModal from "@/components/part/PartDetailsModal";
import EditPartModal from "@/components/part/EditPartModal";
import DeletePartModal from "@/components/part/DeletePartModal";

const conditionLabels: Record<string, string> = {
  origine: "Origine",
  adaptable: "Adaptable",
  occasion: "Occasion",
  reconditionne: "Reconditionné",
};

const roleLabels: Record<string, string> = {
  user: "Utilisateur",
  admin: "Admin",
  super_admin: "Super Admin",
};

export default function AdminPartsClient({
  parts,
  currentUser,
  brands,
  categories,
  carModels,
  regionFilter = null,
}: {
  parts: PartAdmin[];
  currentUser: User;
  brands: Brand[];
  categories: Category[];
  carModels: CarModel[];
  regionFilter?: Region | null;
}) {
  const [detailsPart, setDetailsPart] = useState<PartAdmin | null>(null);
  const [editPart, setEditPart] = useState<PartAdmin | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PartAdmin | null>(null);

  const isSuperAdmin = currentUser.role === "super_admin";
  const isClassicAdmin = currentUser.role === "admin";
  const adminRegionName =
    currentUser.admin_region?.name ?? currentUser.region?.name ?? null;

  const totalCount = parts.length;
  const activeCount = parts.filter((p) => p.is_active && !p.deleted_at).length;
  const pausedCount = parts.filter((p) => !p.is_active && !p.deleted_at).length;
  const deletedCount = parts.filter((p) => p.deleted_at !== null).length;

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-foreground flex items-center gap-3">
          <Package className="w-8 h-8 text-secondary" /> Gestion des pièces
        </h1>
        <p className="text-foreground/60 mt-2">
          {isClassicAdmin
            ? adminRegionName
              ? `Annonces de votre région : ${adminRegionName}. Vous ne pouvez agir que sur vos propres annonces.`
              : "Aucune région assignée à votre compte admin."
            : regionFilter
              ? `Annonces filtrées sur la région : ${regionFilter.name}. Vous ne pouvez agir que sur vos propres annonces.`
              : "Consultez toutes les annonces de la plateforme. Vous ne pouvez agir que sur vos propres annonces."}
        </p>
        {isSuperAdmin && regionFilter && (
          <Link
            href="/admin/parts"
            className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-secondary hover:underline"
          >
            <XIcon className="w-3.5 h-3.5" /> Retirer le filtre (voir toutes les
            régions)
          </Link>
        )}
      </div>

      {isClassicAdmin && !adminRegionName && (
        <div className="mb-6 p-3 rounded-lg bg-warning/10 border border-warning/30 text-warning text-sm flex gap-2">
          <Info className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            Aucune région n&apos;est assignée à votre compte admin. Contactez le
            Super Admin.
          </span>
        </div>
      )}

      {/* Bandeau de stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total" value={totalCount} accent="text-foreground" />
        <StatCard label="Actives" value={activeCount} accent="text-green-600" />
        <StatCard label="En pause" value={pausedCount} accent="text-warning" />
        <StatCard
          label="Supprimées"
          value={deletedCount}
          accent="text-danger"
        />
      </div>

      {parts.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <Package className="w-12 h-12 mx-auto mb-4 text-foreground/20" />
          <h2 className="text-xl font-bold text-foreground mb-2">
            {isClassicAdmin || regionFilter
              ? "Aucune annonce dans ce périmètre"
              : "Aucune annonce sur la plateforme"}
          </h2>
          <p className="text-foreground/60">
            Dès qu&apos;un utilisateur publiera une pièce dans ce périmètre,
            elle apparaîtra ici.
          </p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-background border-b border-border text-foreground/70 uppercase text-xs font-black tracking-wider">
                <tr>
                  <th className="px-6 py-4">Annonce</th>
                  <th className="px-6 py-4">Vendeur</th>
                  <th className="px-6 py-4">État</th>
                  <th className="px-6 py-4">Prix</th>
                  <th className="px-6 py-4">Statut</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {parts.map((p) => {
                  const isMine =
                    p.seller?.id !== undefined &&
                    p.seller.id === currentUser.id;
                  const isDeleted = p.deleted_at !== null;
                  const canEdit = isMine && !isDeleted;
                  const canDelete = isMine && !isDeleted && p.is_active;

                  return (
                    <tr
                      key={p.id}
                      onClick={() => setDetailsPart(p)}
                      className={`hover:bg-background/50 transition-colors cursor-pointer ${
                        isDeleted ? "opacity-60" : ""
                      }`}
                    >
                      <td className="px-6 py-4 max-w-xs">
                        <p className="font-bold text-foreground line-clamp-1">
                          {p.title}
                        </p>
                        <p className="text-foreground/60 text-xs">
                          {p.car_model?.brand?.name} {p.car_model?.name}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        {p.seller ? (
                          <>
                            <p className="font-medium text-foreground text-sm line-clamp-1">
                              {p.seller.full_name || "Sans nom"}
                            </p>
                            <p className="text-foreground/50 text-xs line-clamp-1">
                              {roleLabels[p.seller.role] || p.seller.role}
                            </p>
                          </>
                        ) : (
                          <span className="text-foreground/40 italic text-xs">
                            —
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-primary">
                          {conditionLabels[p.condition] || p.condition}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold">
                        {p.price.toFixed(2)} €
                      </td>
                      <td className="px-6 py-4">
                        {isDeleted ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-danger bg-danger/10 px-2 py-1 rounded">
                            <ShieldAlert className="w-3.5 h-3.5" /> Supprimée
                          </span>
                        ) : p.is_active ? (
                          <span className="text-xs font-bold text-green-600">
                            Actif
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-warning">
                            En pause
                          </span>
                        )}
                      </td>
                      <td
                        className="px-6 py-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-2">
                          {!isDeleted && (
                            <Link
                              href={`/pieces/${p.slug}`}
                              className="p-2 text-foreground/60 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                              title="Voir l'annonce publique"
                              aria-label={`Voir ${p.title}`}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                          )}
                          {canEdit && (
                            <button
                              onClick={() => setEditPart(p)}
                              className="p-2 text-secondary hover:bg-secondary/10 rounded-lg transition-colors"
                              title="Modifier"
                              aria-label={`Modifier ${p.title}`}
                              type="button"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => setDeleteTarget(p)}
                              className="p-2 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                              title="Supprimer"
                              aria-label={`Supprimer ${p.title}`}
                              type="button"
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
      )}

      {detailsPart && (
        <PartDetailsModal
          part={detailsPart}
          deletedAt={detailsPart.deleted_at}
          seller={detailsPart.seller}
          onClose={() => setDetailsPart(null)}
          onEdit={
            detailsPart.seller?.id === currentUser.id && !detailsPart.deleted_at
              ? () => {
                  setEditPart(detailsPart);
                  setDetailsPart(null);
                }
              : undefined
          }
          onDelete={
            detailsPart.seller?.id === currentUser.id &&
            !detailsPart.deleted_at &&
            detailsPart.is_active
              ? () => {
                  setDeleteTarget(detailsPart);
                  setDetailsPart(null);
                }
              : undefined
          }
        />
      )}

      {editPart && (
        <EditPartModal
          part={editPart}
          brands={brands}
          categories={categories}
          carModels={carModels}
          onClose={() => setEditPart(null)}
        />
      )}

      {deleteTarget && (
        <DeletePartModal
          part={deleteTarget}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wider text-foreground/60">
        {label}
      </p>
      <p className={`text-2xl font-black mt-1 ${accent}`}>{value}</p>
    </div>
  );
}
