"use client";

import { useState } from "react";
import Image from "next/image";
import { Search } from "lucide-react";
import { PartImage } from "@/types";
import { getUploadUrl } from "@/lib/parts";

export default function PartGallery({
  images,
  alt,
}: {
  images: PartImage[];
  alt: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="aspect-square sm:aspect-video bg-gray-100 dark:bg-gray-800 rounded-2xl border border-border flex items-center justify-center text-foreground/20">
        <Search className="w-16 h-16" />
      </div>
    );
  }

  // Image principale en premier
  const sorted = [...images].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary),
  );
  const active = sorted[Math.min(activeIndex, sorted.length - 1)];

  return (
    <div className="space-y-3">
      <div className="relative aspect-square sm:aspect-video bg-gray-100 dark:bg-gray-800 rounded-2xl overflow-hidden border border-border">
        <Image
          src={getUploadUrl(active.url)}
          alt={alt}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      </div>
      {sorted.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {sorted.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setActiveIndex(i)}
              className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                i === activeIndex
                  ? "border-primary"
                  : "border-border hover:border-primary/50"
              }`}
              aria-label={`Image ${i + 1} de ${alt}`}
              type="button"
            >
              <Image
                src={getUploadUrl(img.url)}
                alt={`${alt} - miniature ${i + 1}`}
                fill
                sizes="20vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
