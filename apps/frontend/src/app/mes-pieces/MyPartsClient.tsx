"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, ExternalLink } from "lucide-react";
import { Brand, Category, CarModel, Part } from "@/types";
import PartDetailsModal from "@/components/part/PartDetailsModal";
import EditPartModal from "@/components/part/EditPartModal";
import DeletePartModal from "@/components/part/DeletePartModal";

const conditionLabels: Record<string, string> = {
  origine: "Origine",
  adaptable: "Adaptable",
  occasion: "Occasion",
  reconditionne: "Reconditionné",
};

export default function MyPartsClient({
  parts,
  brands,
  categories,
  carModels,
}: {
  parts: Part[];
  brands: Brand[];
  categories: Category[];
  carModels: CarModel[];
}) {
  const [detailsPart, setDetailsPart] = useState<Part | null>(null);
  const [editPart, setEditPart] = useState<Part | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Part | null>(null);

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-foreground">Mes pièces</h1>
          <p className="text-foreground/60 mt-1">
            Gérez vos annonces de pièces détachées.
          </p>
        </div>
        <Link
          href="/vendre"
          className="bg-linear-to-r from-orange-500 to-red-600 text-white px-5 py-2.5 rounded-lg font-bold text-sm shadow-md shadow-orange-500/20 hover:opacity-90 transition-all flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" /> Nouvelle annonce
        </Link>
      </div>

      {parts.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center">
          <h2 className="text-xl font-bold text-foreground mb-2">
            Vous n&apos;avez aucune annonce
          </h2>
          <p className="text-foreground/60 mb-6 max-w-md mx-auto">
            Commencez par publier votre première pièce pour la mettre en vente.
          </p>
          <Link
            href="/vendre"
            className="inline-flex items-center gap-2 bg-linear-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-lg font-bold shadow-md shadow-orange-500/20 hover:opacity-90 transition-all"
          >
            <Plus className="w-4 h-4" /> Créer une annonce
          </Link>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-background border-b border-border text-foreground/70 uppercase text-xs font-black tracking-wider">
                <tr>
                  <th className="px-6 py-4">Annonce</th>
                  <th className="px-6 py-4">État</th>
                  <th className="px-6 py-4">Prix</th>
                  <th className="px-6 py-4">Photos</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {parts.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setDetailsPart(p)}
                    className="hover:bg-background/50 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4">
                      <p className="font-bold text-foreground line-clamp-1">
                        {p.title}
                      </p>
                      <p className="text-foreground/60 text-xs">
                        {p.car_model?.brand?.name} {p.car_model?.name}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-primary">
                        {conditionLabels[p.condition] || p.condition}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold">
                      {p.price.toFixed(2)} €
                    </td>
                    <td className="px-6 py-4 text-foreground/60">
                      {p.images.length} photo{p.images.length > 1 ? "s" : ""}
                    </td>
                    <td
                      className="px-6 py-4 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/pieces/${p.slug}`}
                          className="p-2 text-foreground/60 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          title="Voir l'annonce publique"
                          aria-label={`Voir ${p.title}`}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => setEditPart(p)}
                          className="p-2 text-secondary hover:bg-secondary/10 rounded-lg transition-colors"
                          title="Modifier"
                          aria-label={`Modifier ${p.title}`}
                          type="button"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(p)}
                          className="p-2 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                          title="Supprimer"
                          aria-label={`Supprimer ${p.title}`}
                          type="button"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {detailsPart && (
        <PartDetailsModal
          part={detailsPart}
          onClose={() => setDetailsPart(null)}
          onEdit={() => {
            setEditPart(detailsPart);
            setDetailsPart(null);
          }}
          onDelete={() => {
            setDeleteTarget(detailsPart);
            setDetailsPart(null);
          }}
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
