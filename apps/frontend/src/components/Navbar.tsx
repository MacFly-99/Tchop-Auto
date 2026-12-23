"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Car,
  ShoppingCart,
  MessageSquare,
  Menu,
  X,
  Search,
  LogOut,
  User as UserIcon,
  ChevronDown,
  Package,
  LayoutDashboard,
  Settings,
  Shield,
} from "lucide-react";
import { User } from "@/types";
import { logoutAction } from "@/lib/auth";
import { fetchUnreadCount } from "@/lib/messages-actions";
import SearchModal from "@/components/SearchModal";

export default function Navbar({
  user,
  cartCount = 0,
  unreadMessages = 0,
}: {
  user: User | null;
  cartCount?: number;
  unreadMessages?: number;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(unreadMessages);
  const [previousUnreadMessages, setPreviousUnreadMessages] =
    useState(unreadMessages);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Sync lors d'une navigation, sans synchronisation dans un effet.
  if (previousUnreadMessages !== unreadMessages) {
    setPreviousUnreadMessages(unreadMessages);
    setUnreadCount(unreadMessages);
  }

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

  // Polling unread count toutes les 30 s (si connecté)
  useEffect(() => {
    if (!user) return;
    const refresh = async () => {
      const count = await fetchUnreadCount();
      setUnreadCount(count);
    };
    refresh();
    const interval = setInterval(refresh, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Écoute l'event custom pour refresh immédiat (ex: ouverture d'une conv)
  useEffect(() => {
    if (!user) return;
    const handler = async () => {
      const count = await fetchUnreadCount();
      setUnreadCount(count);
    };
    window.addEventListener("unread:refresh", handler);
    return () => window.removeEventListener("unread:refresh", handler);
  }, [user]);

  const isAdmin = user?.role === "admin" || user?.role === "super_admin";
  const cartBadge = cartCount > 99 ? "99+" : String(cartCount);
  const msgBadge = unreadCount > 99 ? "99+" : String(unreadCount);

  const openSearch = () => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(true);
  };

  return (
    <>
      <header className="bg-card/90 backdrop-blur-md border-b border-border text-foreground sticky top-0 z-50 transition-colors duration-300 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="shrink-0 flex items-center gap-2">
              <Link
                href="/"
                className="flex items-center gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md p-1"
              >
                <div className="bg-linear-to-br from-orange-500 to-red-600 p-2 rounded-lg shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
                  <Car className="w-5 h-5 text-white" />
                </div>
                <span className="font-black text-xl tracking-tight uppercase italic text-foreground">
                  Tchop{" "}
                  <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-500 to-red-600">
                    Auto
                  </span>
                </span>
              </Link>
            </div>

            <nav className="hidden lg:flex items-center space-x-1">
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

            <div className="hidden lg:flex items-center space-x-1">
              <button
                onClick={openSearch}
                className="p-2 text-foreground/70 hover:text-primary hover:bg-background/80 rounded-md transition-colors"
                aria-label="Rechercher"
                type="button"
              >
                <Search className="w-5 h-5" />
              </button>
              <Link
                href="/messages"
                className="relative p-2 text-foreground/70 hover:text-primary hover:bg-background/80 rounded-md transition-colors"
                aria-label={`Messages${unreadCount > 0 ? ` (${unreadCount} non lus)` : ""}`}
              >
                <MessageSquare className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 flex items-center justify-center rounded-full bg-secondary text-secondary-foreground text-[10px] font-black leading-none">
                    {msgBadge}
                  </span>
                )}
              </Link>
              <Link
                href="/panier"
                className="relative p-2 text-foreground/70 hover:text-primary hover:bg-background/80 rounded-md transition-colors"
                aria-label={`Panier (${cartCount} article${cartCount > 1 ? "s" : ""})`}
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 flex items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-black leading-none">
                    {cartBadge}
                  </span>
                )}
              </Link>

              <div className="h-6 w-px bg-border mx-3"></div>

              {user ? (
                <>
                  <Link
                    href="/vendre"
                    className="bg-linear-to-r from-orange-500 to-red-600 text-white px-4 py-2 rounded-md font-bold text-sm shadow-md shadow-orange-500/20 hover:opacity-90 transition-all mr-3"
                  >
                    + Vendre
                  </Link>

                  <div className="relative" ref={userMenuRef}>
                    <button
                      onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                      className="flex items-center gap-2 p-1.5 rounded-full hover:bg-background/80 transition-colors"
                    >
                      <div className="bg-secondary/10 p-1.5 rounded-full">
                        <UserIcon className="w-4 h-4 text-secondary" />
                      </div>
                      <span className="text-sm font-medium hidden xl:inline">
                        {user.full_name || user.email}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-foreground/50 transition-transform ${
                          isUserMenuOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isUserMenuOpen && (
                      <div className="absolute right-0 mt-2 w-64 bg-card border border-border rounded-xl shadow-xl py-1 z-50 animate-in fade-in zoom-in-95">
                        <div className="px-4 py-2 border-b border-border">
                          <p className="text-sm font-bold text-foreground">
                            {user.full_name || "Utilisateur"}
                          </p>
                          <p className="text-xs text-foreground/60 truncate">
                            {user.email}
                          </p>
                          <span className="inline-block mt-1 text-[10px] font-black uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded">
                            {user.role}
                          </span>
                        </div>

                        <Link
                          href="/dashboard"
                          className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-foreground/80 hover:bg-background/80 transition-colors"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <LayoutDashboard className="w-4 h-4 text-foreground/60" />{" "}
                          Mon Dashboard
                        </Link>
                        <Link
                          href="/mes-pieces"
                          className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-background/80 transition-colors"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <Package className="w-4 h-4 text-foreground/60" /> Mes
                          pièces
                        </Link>
                        <Link
                          href="/settings"
                          className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-background/80 transition-colors"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <Settings className="w-4 h-4 text-foreground/60" />{" "}
                          Paramètres
                        </Link>

                        {isAdmin && (
                          <>
                            <div className="border-t border-border my-1"></div>
                            <Link
                              href="/admin"
                              className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-secondary hover:bg-secondary/5 transition-colors"
                              onClick={() => setIsUserMenuOpen(false)}
                            >
                              <Shield className="w-4 h-4" /> Espace Admin
                            </Link>
                          </>
                        )}

                        <div className="border-t border-border my-1"></div>
                        <form action={logoutAction}>
                          <button className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-danger hover:bg-danger/10 transition-colors text-left">
                            <LogOut className="w-4 h-4" /> Déconnexion
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    href="/login"
                    className="font-bold text-sm text-foreground hover:text-primary transition-colors"
                  >
                    Connexion
                  </Link>
                  <Link
                    href="/register"
                    className="bg-linear-to-r from-orange-500 to-red-600 text-white px-4 py-2 rounded-md font-bold text-sm shadow-md hover:opacity-90 transition-all"
                  >
                    S&apos;inscrire
                  </Link>
                </div>
              )}
            </div>

            <div className="lg:hidden flex items-center gap-1">
              <button
                onClick={openSearch}
                className="text-foreground hover:text-primary p-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="Rechercher"
                type="button"
              >
                <Search className="w-5 h-5" />
              </button>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-foreground hover:text-primary p-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={
                  isMobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"
                }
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

        {isMobileMenuOpen && (
          <div className="lg:hidden bg-card border-t border-border absolute w-full shadow-2xl animate-in slide-in-from-top-2">
            <nav
              className="px-4 pt-2 pb-6 space-y-1"
              aria-label="Navigation mobile"
            >
              <Link
                href="/catalogue"
                className="block px-3 py-3 rounded-md text-base font-medium hover:bg-background hover:text-primary transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Catalogue
              </Link>
              <Link
                href="/a-propos"
                className="block px-3 py-3 rounded-md text-base font-medium hover:bg-background hover:text-primary transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                À propos
              </Link>

              {user ? (
                <>
                  <div className="px-3 py-3 border-b border-border mb-2 mt-2">
                    <p className="font-bold text-foreground">
                      {user.full_name || user.email}
                    </p>
                    <span className="inline-block mt-1 text-[10px] font-black uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded">
                      {user.role}
                    </span>
                  </div>

                  <Link
                    href="/vendre"
                    className="block px-3 py-3 rounded-md text-base font-bold bg-linear-to-r from-orange-500 to-red-600 text-white text-center hover:opacity-90 shadow-sm mb-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    + Vendre une pièce
                  </Link>

                  <Link
                    href="/dashboard"
                    className="block px-3 py-3 rounded-md text-base font-bold text-foreground/80 hover:bg-background transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <LayoutDashboard className="w-4 h-4 inline mr-2" /> Mon
                    Dashboard
                  </Link>
                  <Link
                    href="/mes-pieces"
                    className="block px-3 py-3 rounded-md text-base font-medium hover:bg-background hover:text-primary transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Mes pièces
                  </Link>
                  <Link
                    href="/messages"
                    className="flex items-center justify-between px-3 py-3 rounded-md text-base font-medium hover:bg-background hover:text-primary transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <span>Messages</span>
                    {unreadCount > 0 && (
                      <span className="min-w-5 h-5 px-1.5 flex items-center justify-center rounded-full bg-secondary text-secondary-foreground text-xs font-black">
                        {msgBadge}
                      </span>
                    )}
                  </Link>
                  <Link
                    href="/panier"
                    className="flex items-center justify-between px-3 py-3 rounded-md text-base font-medium hover:bg-background hover:text-primary transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <span>Panier</span>
                    {cartCount > 0 && (
                      <span className="min-w-5 h-5 px-1.5 flex items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-black">
                        {cartBadge}
                      </span>
                    )}
                  </Link>
                  <Link
                    href="/settings"
                    className="block px-3 py-3 rounded-md text-base font-medium hover:bg-background hover:text-primary transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <Settings className="w-4 h-4 inline mr-2" /> Paramètres
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      className="block px-3 py-3 rounded-md text-base font-bold text-secondary hover:bg-secondary/5 transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Shield className="w-4 h-4 inline mr-2" /> Espace Admin
                    </Link>
                  )}

                  <div className="mt-4 pt-4 border-t border-border">
                    <form action={logoutAction}>
                      <button className="w-full px-3 py-3 rounded-md text-base font-bold text-danger bg-danger/10 hover:bg-danger/20 transition-colors flex items-center justify-center gap-2">
                        <LogOut className="w-4 h-4" /> Déconnexion
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="border-t border-border mt-4 pt-4 flex flex-col gap-3">
                  <Link
                    href="/login"
                    className="block px-3 py-3 rounded-md text-base font-bold border border-border text-center hover:bg-background transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Connexion
                  </Link>
                  <Link
                    href="/register"
                    className="block px-3 py-3 rounded-md text-base font-bold bg-linear-to-r from-orange-500 to-red-600 text-white text-center hover:opacity-90 transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    S&apos;inscrire
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
