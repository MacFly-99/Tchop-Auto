"use client";

import { useRouter } from "next/navigation";
import { Region } from "@/types";
import { MapPin } from "lucide-react";

export default function RegionSelector({
  regions,
  selectedId,
}: {
  regions: Region[];
  selectedId?: number;
}) {
  const router = useRouter();

  return (
    <div className="flex items-center gap-2">
      <MapPin className="w-4 h-4 text-primary shrink-0" />
      <select
        value={selectedId ?? ""}
        onChange={(e) =>
          router.push(`/admin/stats?region_id=${e.target.value}`)
        }
        className="bg-card border border-border rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-primary outline-none cursor-pointer"
        aria-label="Sélectionner une région"
      >
        {regions.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </select>
    </div>
  );
}
