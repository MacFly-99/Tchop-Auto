"use client";

import { Search, MapPin } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-card border-b border-border py-12 sm:py-20">
      {/* Éléments de fond décoratifs */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 pointer-events-none"></div>
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-secondary/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-foreground mb-4 uppercase italic">
          Trouve la pièce{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-500 to-red-600">
            qu&apos;il te faut
          </span>
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg sm:text-xl text-foreground/70">
          Des milliers de pièces détachées auto, neuves et d&apos;occasion.
          Qualité, rapidité et sécurité.
        </p>

        {/* Bloc de recherche et filtres */}
        <div className="mt-8 max-w-5xl mx-auto">
          <form
            className="bg-background border border-border rounded-2xl shadow-xl shadow-black/5 dark:shadow-black/20 p-4 sm:p-6"
            onSubmit={(e) => e.preventDefault()}
          >
            {/* Ligne 1 : Recherche principale */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative grow flex items-center bg-card border border-border rounded-lg focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                <Search className="absolute left-4 w-5 h-5 text-foreground/40" />
                <input
                  type="text"
                  placeholder="Rechercher une pièce (ex: plaquette, phare...)"
                  className="w-full pl-12 pr-4 py-3 bg-transparent border-none focus:ring-0 text-foreground placeholder:text-foreground/40 text-base sm:text-lg outline-none"
                  aria-label="Rechercher une pièce détachée"
                />
              </div>

              <div className="hidden md:flex items-center bg-card border border-border rounded-lg px-3 min-w-50">
                <MapPin className="w-5 h-5 text-foreground/40 mr-2 shrink-0" />
                <select className="w-full bg-transparent border-none focus:ring-0 text-foreground/70 font-medium outline-none cursor-pointer py-3">
                  <option>Toute la France</option>
                  <option>Paris</option>
                  <option>Lyon</option>
                  <option>Marseille</option>
                </select>
              </div>

              <button
                type="submit"
                className="bg-linear-to-r from-orange-500 to-red-600 text-white px-8 py-3 rounded-lg font-bold text-lg hover:opacity-90 transition-all shadow-md shadow-orange-500/20 w-full sm:w-auto shrink-0"
              >
                Rechercher
              </button>
            </div>

            {/* Ligne 2 : Filtres avancés */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <select className="w-full bg-card border border-border rounded-lg px-3 py-2.5 text-sm text-foreground/80 focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer">
                <option>Toutes les marques</option>
                <option>Renault</option>
                <option>Peugeot</option>
                <option>Citroën</option>
              </select>

              <select className="w-full bg-card border border-border rounded-lg px-3 py-2.5 text-sm text-foreground/80 focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer">
                <option>Toutes les catégories</option>
                <option>Freinage</option>
                <option>Moteur</option>
                <option>Éclairage</option>
              </select>

              <select className="w-full bg-card border border-border rounded-lg px-3 py-2.5 text-sm text-foreground/80 focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer">
                <option>Tous les états</option>
                <option>Neuf</option>
                <option>Occasion</option>
                <option>Reconditionné</option>
              </select>

              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Prix min (€)"
                  className="w-full bg-card border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-foreground/40"
                />
                <input
                  type="number"
                  placeholder="Prix max (€)"
                  className="w-full bg-card border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-foreground/40"
                />
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
