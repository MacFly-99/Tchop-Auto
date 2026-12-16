"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";
import Modal from "@/components/ui/Modal";

const POPULAR_SEARCHES = [
  "Plaquettes de frein",
  "Phare avant",
  "Rétroviseur",
  "Filtre à huile",
];

export default function SearchModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return <SearchModalContent onClose={onClose} />;
}

function SearchModalContent({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Autofocus après l'ouverture de la modale (laisse le temps au DOM)
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);

  const goToSearch = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    router.push(`/catalogue?q=${encodeURIComponent(trimmed)}`);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    goToSearch(query);
  };

  return (
    <Modal onClose={onClose} maxWidth="lg" ariaLabel="Rechercher une pièce">
      <div className="mb-4 pr-8">
        <h2 className="text-xl font-bold text-foreground">Rechercher</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une pièce (ex: plaquette, phare...)"
            className="w-full pl-12 pr-4 py-3 bg-background border border-border rounded-lg text-foreground text-base sm:text-lg focus:ring-2 focus:ring-primary outline-none"
            aria-label="Rechercher une pièce"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!query.trim()}
            className="bg-linear-to-r from-orange-500 to-red-600 text-white px-5 py-2 rounded-lg font-bold text-sm hover:opacity-90 transition-all disabled:opacity-40 flex items-center gap-2"
          >
            Rechercher <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="pt-4 border-t border-border">
          <p className="text-xs font-bold uppercase tracking-wider text-foreground/60 mb-3">
            Recherches populaires
          </p>
          <div className="flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => goToSearch(s)}
                className="px-3 py-1.5 bg-background border border-border rounded-full text-sm text-foreground/80 hover:border-primary hover:text-primary transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}
