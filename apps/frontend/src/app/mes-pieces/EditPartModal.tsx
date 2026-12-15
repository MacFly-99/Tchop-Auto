"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Info, Image as ImageIcon, Save, Upload, Trash2 } from "lucide-react";
import { Brand, Category, CarModel, Part, PartImage } from "@/types";
import {
  updatePart,
  uploadPartImage,
  deletePartImage,
} from "@/lib/parts-actions";
import { getUploadUrl } from "@/lib/parts";
import { useToast } from "@/components/ui/Toast";
import Modal from "@/components/ui/Modal";
import PartForm, { PartFormData } from "@/components/part/PartForm";

function partToFormData(part: Part): PartFormData {
  return {
    title: part.title,
    description: part.description,
    price: part.price.toString(),
    condition: part.condition,
    stock: part.stock.toString(),
    category_id: part.category.id.toString(),
    brand_id: (part.car_model.brand?.id || part.car_model.brand_id).toString(),
    car_model_id: part.car_model.id.toString(),
    zip_code: part.zip_code,
    city: part.city,
    region: part.region,
    _website: "",
  };
}

export default function EditPartModal({
  part,
  brands,
  categories,
  carModels,
  onClose,
}: {
  part: Part;
  brands: Brand[];
  categories: Category[];
  carModels: CarModel[];
  onClose: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState<"info" | "photos">("info");
  const [formData, setFormData] = useState<PartFormData>(partToFormData(part));
  const [isPending, setIsPending] = useState(false);
  const [images, setImages] = useState<PartImage[]>(part.images);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    const res = await updatePart(part.id, {
      title: formData.title,
      description: formData.description,
      price: parseFloat(formData.price),
      condition: formData.condition,
      zip_code: formData.zip_code,
      city: formData.city,
      region: formData.region,
      stock: parseInt(formData.stock, 10) || 1,
      category_id: parseInt(formData.category_id, 10),
      car_model_id: parseInt(formData.car_model_id, 10),
      _website: formData._website,
    });
    setIsPending(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Annonce mise à jour.");
      onClose();
      router.refresh();
    }
  };

  const handleUpload = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image trop volumineuse (max 5 Mo).");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Format accepté : JPEG, PNG ou WebP.");
      return;
    }
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await uploadPartImage(part.id, fd);
    setUploading(false);
    if (res.error) {
      toast.error(res.error);
    } else if (res.image) {
      setImages([...images, res.image]);
      toast.success("Photo ajoutée.");
      router.refresh();
    }
  };

  const handleDeleteImage = async (imageId: number) => {
    const res = await deletePartImage(part.id, imageId);
    if (res.error) {
      toast.error(res.error);
    } else {
      setImages(images.filter((i) => i.id !== imageId));
      toast.success("Photo supprimée.");
      router.refresh();
    }
  };

  return (
    <Modal onClose={onClose} maxWidth="lg" ariaLabel="Modifier l'annonce">
      <div className="mb-6 pr-8">
        <h2 className="text-xl font-bold text-foreground">
          Modifier l&apos;annonce
        </h2>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border mb-6">
        <button
          type="button"
          onClick={() => setTab("info")}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-bold border-b-2 -mb-px transition-colors ${
            tab === "info"
              ? "border-primary text-primary"
              : "border-transparent text-foreground/60 hover:text-foreground"
          }`}
        >
          <Info className="w-4 h-4" /> Informations
        </button>
        <button
          type="button"
          onClick={() => setTab("photos")}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-bold border-b-2 -mb-px transition-colors ${
            tab === "photos"
              ? "border-primary text-primary"
              : "border-transparent text-foreground/60 hover:text-foreground"
          }`}
        >
          <ImageIcon className="w-4 h-4" /> Photos ({images.length})
        </button>
      </div>

      {tab === "info" ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <PartForm
            brands={brands}
            categories={categories}
            carModels={carModels}
            data={formData}
            onChange={setFormData}
            disabled={isPending}
          />

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-background transition-colors disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 rounded-lg bg-linear-to-r from-orange-500 to-red-600 text-white text-sm font-bold hover:opacity-90 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {isPending ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          {images.length === 0 ? (
            <div className="text-center py-8 text-foreground/60 border-2 border-dashed border-border rounded-xl">
              <ImageIcon className="w-10 h-10 mx-auto mb-2 text-foreground/30" />
              <p className="text-sm font-medium">Aucune photo pour le moment</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="relative aspect-square rounded-lg overflow-hidden border border-border group"
                >
                  <Image
                    src={getUploadUrl(img.url)}
                    alt={`Photo de ${part.title}`}
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                  {img.is_primary && (
                    <span className="absolute top-2 left-2 text-[10px] font-black uppercase tracking-wider bg-primary text-white px-2 py-0.5 rounded">
                      Principale
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteImage(img.id)}
                    className="absolute top-2 right-2 p-1.5 bg-danger text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Supprimer cette photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <label
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed border-border cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors ${
              uploading || images.length >= 5
                ? "opacity-50 pointer-events-none"
                : ""
            }`}
          >
            <Upload className="w-4 h-4 text-foreground/60" />
            <span className="text-sm font-bold text-foreground/80">
              {uploading ? "Upload en cours..." : "Ajouter une photo"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={uploading || images.length >= 5}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  handleUpload(f);
                  e.target.value = "";
                }
              }}
            />
          </label>
          <p className="text-xs text-foreground/50 text-center">
            Maximum 5 photos · Formats JPEG, PNG, WebP · 5 Mo max par photo
          </p>
        </div>
      )}
    </Modal>
  );
}
