import Link from "next/link";
import Image from "next/image";
import { MapPin, Search } from "lucide-react";
import { Part } from "@/types";
import { getPrimaryImageUrl } from "@/lib/parts";

const conditionLabel: Record<string, string> = {
  origine: "Origine",
  adaptable: "Adaptable",
  occasion: "Occasion",
  reconditionne: "Reconditionné",
};

export default function PartCard({ part }: { part: Part }) {
  const imageUrl = getPrimaryImageUrl(part);
  const brandName = part.car_model?.brand?.name || "";
  const modelName = part.car_model?.name || "";

  return (
    <Link
      href={`/pieces/${part.slug}`}
      className="group bg-card border border-border rounded-xl shadow-sm hover:shadow-lg hover:border-primary/50 transition-all overflow-hidden flex flex-col"
      aria-label={`Voir ${part.title}`}
    >
      <div className="aspect-video bg-gray-100 dark:bg-gray-800 relative overflow-hidden">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={part.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-foreground/20">
            <Search className="w-12 h-12" />
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col grow">
        <div className="flex justify-between items-start mb-2 gap-2">
          <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-md uppercase tracking-wider">
            {conditionLabel[part.condition] || part.condition}
          </span>
          <span className="text-lg font-black text-foreground shrink-0">
            {part.price.toFixed(2)} €
          </span>
        </div>
        <h3 className="font-bold text-lg text-foreground leading-tight mb-1 line-clamp-2">
          {part.title}
        </h3>
        <p className="text-sm text-foreground/60 mb-4">
          {brandName} {modelName}
        </p>

        <div className="mt-auto pt-4 border-t border-border flex justify-between items-center">
          <span className="text-xs text-foreground/50 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {part.city || "France"}
          </span>
          <span className="text-secondary font-bold text-sm group-hover:underline">
            Voir l&apos;annonce
          </span>
        </div>
      </div>
    </Link>
  );
}
