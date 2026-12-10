"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Car,
  ShoppingCart,
  MessageSquare,
  Shield,
  Menu,
  X,
  Search,
  LogOut,
  User,
  ChevronDown,
  Package,
} from "lucide-react";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="bg-card/90 backdrop-blur-md border-b border-border text-foreground sticky top-0 z-50 transition-colors duration-300 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo avec Dégradé et espace */}
          <div className="shrink-0 flex items-center gap-2 cursor-pointer">
            <Link
              href="/"
              className="flex items-center gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md p-1"
              aria-label="Retour à l'accueil Car Palace"
            >
              <div className="bg-linear-to-br from-orange-500 to-red-600 p-2 rounded-lg shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
                <Car className="w-5 h-5 text-white" />
              </div>
              <span className="font-black text-xl tracking-tight uppercase italic text-foreground">
                Car{" "}
                <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-500 to-red-600">
                  Palace
                </span>
              </span>
            </Link>
          </div>

          {/* Navigation Centrale */}
          <nav
            className="hidden lg:flex items-center space-x-1"
            aria-label="Navigation principale"
          >
            <Link
              href="/catalogue"
              className="px-4 py-2 rounded-md hover:bg-background/80 hover:text-primary transition-colors font-medium text-sm"
            >
              Catalogue
            </Link>
            <Link
              href="/a-propos"
              className="px-4 py-2 rounded-md hover:bg-background/80 hover:text-primary transition-colors font-medium text-sm"
            >
              À propos
            </Link>
          </nav>

          {/* Espace Utilisateur */}
          <div className="hidden lg:flex items-center space-x-1">
            <button
              className="p-2 text-foreground/70 hover:text-primary hover:bg-background/80 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Rechercher"
            >
              <Search className="w-5 h-5" />
            </button>
            <Link
              href="/messages"
              className="p-2 text-foreground/70 hover:text-primary hover:bg-background/80 rounded-md transition-colors"
              aria-label="Messages"
            >
              <MessageSquare className="w-5 h-5" />
            </Link>
            <Link
              href="/panier"
              className="p-2 text-foreground/70 hover:text-primary hover:bg-background/80 rounded-md transition-colors"
              aria-label="Panier"
            >
              <ShoppingCart className="w-5 h-5" />
            </Link>

            <div className="h-6 w-px bg-border mx-3"></div>

            {/* Bouton + Vendre (Dégradé) */}
            <Link
              href="/vendre"
              className="bg-linear-to-r from-orange-500 to-red-600 text-white px-4 py-2 rounded-md font-bold text-sm shadow-md shadow-orange-500/20 hover:opacity-90 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-orange-500 mr-3"
            >
              + Vendre
            </Link>

            {/* Menu Utilisateur */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 p-1.5 rounded-full hover:bg-background/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-expanded={isUserMenuOpen}
              >
                <div className="bg-secondary/10 p-1.5 rounded-full">
                  <User className="w-4 h-4 text-secondary" />
                </div>
                <span className="text-sm font-medium text-foreground/80 hidden xl:inline">
                  admin@car-palace.fr
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-foreground/50 transition-transform ${isUserMenuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-xl shadow-xl py-1 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-4 py-2 border-b border-border">
                    <p className="text-sm font-medium text-foreground">
                      Admin Car Palace
                    </p>
                    <p className="text-xs text-foreground/60 truncate">
                      admin@car-palace.fr
                    </p>
                  </div>
                  <Link
                    href="/mes-pieces"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-foreground hover:bg-background/80 transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <Package className="w-4 h-4 text-foreground/60" /> Mes
                    pièces
                  </Link>
                  <Link
                    href="/admin"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-secondary hover:bg-secondary/5 transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <Shield className="w-4 h-4" /> Espace Admin
                  </Link>
                  <div className="border-t border-border my-1"></div>
                  <button
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-danger hover:bg-danger/10 transition-colors text-left"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    <LogOut className="w-4 h-4" /> Déconnexion
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-foreground hover:text-primary p-2 rounded-md"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-card border-t border-border absolute w-full shadow-2xl animate-in slide-in-from-top-2">
          <nav className="px-4 pt-2 pb-6 space-y-1">
            <Link
              href="/catalogue"
              className="block px-3 py-3 rounded-md font-medium hover:bg-background/80"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Catalogue
            </Link>
            <Link
              href="/a-propos"
              className="block px-3 py-3 rounded-md font-medium hover:bg-background/80"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              À propos
            </Link>
            <Link
              href="/vendre"
              className="block px-3 py-3 rounded-md font-medium hover:bg-background/80"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Vendre
            </Link>
            <Link
              href="/mes-pieces"
              className="block px-3 py-3 rounded-md font-medium hover:bg-background/80"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Mes pièces
            </Link>
            <Link
              href="/messages"
              className="block px-3 py-3 rounded-md font-medium hover:bg-background/80"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Messages
            </Link>
            <Link
              href="/panier"
              className="block px-3 py-3 rounded-md font-medium hover:bg-background/80"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Panier
            </Link>

            <div className="border-t border-border mt-4 pt-4 flex flex-col gap-3">
              <Link
                href="/admin"
                className="px-3 py-3 rounded-md font-bold bg-secondary text-white flex justify-center items-center gap-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Shield className="w-4 h-4" /> Espace Admin
              </Link>
              <div className="mt-4 pt-4 border-t border-border flex flex-col items-center gap-3">
                <div className="text-sm font-semibold text-foreground/70 bg-background px-3 py-1.5 rounded-md border border-border w-full text-center">
                  admin@car-palace.fr
                </div>
                <button
                  className="w-full bg-danger/10 text-danger px-3 py-3 rounded-md font-bold flex items-center justify-center gap-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <LogOut className="w-4 h-4" /> Déconnexion
                </button>
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
