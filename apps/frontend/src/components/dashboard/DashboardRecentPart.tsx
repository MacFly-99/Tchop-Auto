import Link from "next/link";
import Image from "next/image";
import { Search, Pause } from "lucide-react";
import { DashboardPartSummary } from "@/types";
import { getUploadUrl } from "@/lib/parts";

export default function DashboardRecentPart({
  part,
}: {
  part: DashboardPartSummary;
}) {
  return (
    <Link
      href={`/pieces/${part.slug}`}
      className="group bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-lg hover:border-primary/50 transition-all flex flex-col"
    >
      <div className="aspect-video bg-gray-100 dark:bg-gray-800 relative overflow-hidden">
        {part.primary_image_url ? (
          <Image
            src={getUploadUrl(part.primary_image_url)}
            alt={part.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-foreground/20">
            <Search className="w-8 h-8" />
          </div>
        )}
        {!part.is_active && (
          <span className="absolute top-2 left-2 text-[10px] font-black uppercase tracking-wider bg-warning text-white px-2 py-0.5 rounded flex items-center gap-1">
            <Pause className="w-2.5 h-2.5" /> En pause
          </span>
        )}
      </div>
      <div className="p-3 flex flex-col grow">
        <h3 className="font-bold text-sm text-foreground line-clamp-2 mb-1">
          {part.title}
        </h3>
        <p className="text-base font-black text-primary mt-auto">
          {part.price.toFixed(2)} €
        </p>
      </div>
    </Link>
  );
}
