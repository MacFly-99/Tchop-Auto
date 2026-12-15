"use client";

import {
  MapPin,
  Package,
  Calendar,
  Edit,
  Trash2,
  User as UserIcon,
  AlertTriangle,
} from "lucide-react";
import { Part } from "@/types";
import Modal from "@/components/ui/Modal";
import PartGallery from "@/components/part/PartGallery";

const conditionLabels: Record<string, string> = {
  origine: "Origine",
  adaptable: "Adaptable",
  occasion: "Occasion",
  reconditionne: "Reconditionné",
};

interface PartDetailsModalProps {
  part: Part;
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  /** Affiché uniquement en vue admin si la pièce est soft-deleted */
  deletedAt?: string | null;
  /** Affiché uniquement en vue admin */
  seller?: { full_name: string | null; email: string } | null;
}

export default function PartDetailsModal({
  part,
  onClose,
  onEdit,
  onDelete,
  deletedAt,
  seller,
}: PartDetailsModalProps) {
  return (
    <Modal
      onClose={onClose}
      maxWidth="lg"
      ariaLabel={`Détails de ${part.title}`}
    >
      <div className="space-y-4">
        {deletedAt && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">Annonce supprimée</p>
              <p className="text-xs mt-0.5">
                Supprimée le{" "}
                {new Date(deletedAt).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}{" "}
                (visible uniquement par les administrateurs)
              </p>
            </div>
          </div>
        )}

        <PartGallery images={part.images} alt={part.title} />

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-md uppercase tracking-wider">
            {conditionLabels[part.condition] || part.condition}
          </span>
          <span className="text-xs font-medium text-foreground/60">
            {part.category.name}
          </span>
        </div>

        <h2 className="text-2xl font-black text-foreground leading-tight">
          {part.title}
        </h2>
        <p className="text-sm text-foreground/60">
          {part.car_model?.brand?.name} {part.car_model?.name}
        </p>
        <p className="text-3xl font-black text-foreground">
          {part.price.toFixed(2)} €
        </p>

        <div className="flex flex-wrap gap-4 text-sm text-foreground/60 py-3 border-y border-border">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4" />
            {part.city}, {part.region}
          </span>
          <span className="flex items-center gap-1.5">
            <Package className="w-4 h-4" />
            {part.stock} en stock
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {new Date(part.created_at).toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>

        {seller && (
          <div className="flex items-center gap-2.5 p-3 rounded-lg bg-background border border-border text-sm">
            <UserIcon className="w-4 h-4 text-foreground/60 shrink-0" />
            <div>
              <p className="text-xs text-foreground/60 uppercase tracking-wider font-bold">
                Vendeur
              </p>
              <p className="font-medium text-foreground">
                {seller.full_name || "Sans nom"}{" "}
                <span className="text-foreground/60">· {seller.email}</span>
              </p>
            </div>
          </div>
        )}

        <div className="text-sm text-foreground/80 whitespace-pre-line leading-relaxed">
          {part.description}
        </div>

        {(onEdit || onDelete) && (
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            {onDelete && (
              <button
                onClick={onDelete}
                className="px-4 py-2 rounded-lg border border-danger/30 text-danger text-sm font-bold hover:bg-danger/10 transition-colors flex items-center gap-2"
                type="button"
              >
                <Trash2 className="w-4 h-4" /> Supprimer
              </button>
            )}
            {onEdit && (
              <button
                onClick={onEdit}
                className="px-4 py-2 rounded-lg bg-linear-to-r from-orange-500 to-red-600 text-white text-sm font-bold hover:opacity-90 transition-colors flex items-center gap-2"
                type="button"
              >
                <Edit className="w-4 h-4" /> Modifier
              </button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
