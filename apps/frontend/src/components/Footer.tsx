import Link from "next/link";
import { Car } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-footer-bg text-white mt-auto border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6">
          {/* 1. Logo & Description */}
          <div className="col-span-1 md:col-span-2 lg:col-span-4">
            <Link href="/" className="flex items-center gap-2 mb-4 group w-fit">
              <div className="bg-linear-to-br from-orange-500 to-red-600 p-2 rounded-lg shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
                <Car className="w-5 h-5 text-white" />
              </div>
              <span className="font-black text-xl tracking-tight uppercase italic text-white">
                Auto{" "}
                <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-500 to-red-600">
                  Tchop
                </span>
              </span>
            </Link>
            <p className="text-sm text-white/70 leading-relaxed max-w-xs">
              La plateforme française de vente de pièces détachées automobiles.
              Des pièces de qualité, au meilleur prix.
            </p>
          </div>

          {/* 2. Navigation */}
          <nav
            className="col-span-1 lg:col-span-2"
            aria-label="Navigation du pied de page"
          >
            <h3 className="text-base font-bold mb-4 uppercase tracking-wider text-white/90">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <Link
                  href="/catalogue"
                  className="hover:text-white transition-colors"
                >
                  Catalogue
                </Link>
              </li>
              <li>
                <Link
                  href="/a-propos"
                  className="hover:text-white transition-colors"
                >
                  À propos
                </Link>
              </li>
              <li>
                <Link
                  href="/vendre"
                  className="hover:text-white transition-colors"
                >
                  Vendre une pièce
                </Link>
              </li>
              <li>
                <Link
                  href="/mes-pieces"
                  className="hover:text-white transition-colors"
                >
                  Mes annonces
                </Link>
              </li>
            </ul>
          </nav>

          {/* 3. Contact */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="text-base font-bold mb-4 uppercase tracking-wider text-white/90">
              Contact
            </h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li className="flex items-start gap-2">
                <span className="mt-0.5">📧</span>
                <a
                  href="mailto:contact.matteo.devweb@gmail.com"
                  className="hover:text-white transition-colors break-all"
                >
                  contact.matteo.devweb@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <span>📍</span> France
              </li>
            </ul>
          </div>

          {/* 4. Légal & Support */}
          <nav
            className="col-span-1 lg:col-span-3"
            aria-label="Liens légaux et support"
          >
            <h3 className="text-base font-bold mb-4 uppercase tracking-wider text-white/90">
              Légal & Support
            </h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li>
                <Link
                  href="/confidentialite"
                  className="hover:text-white transition-colors"
                >
                  Politique de confidentialité
                </Link>
              </li>
              <li>
                <Link
                  href="/mentions-legales"
                  className="hover:text-white transition-colors"
                >
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link
                  href="/cgu"
                  className="hover:text-white transition-colors"
                >
                  CGU / CGV
                </Link>
              </li>
              <li>
                <Link
                  href="/licences"
                  className="hover:text-white transition-colors"
                >
                  Licences
                </Link>
              </li>
              <li>
                <Link
                  href="/licences-tiers"
                  className="hover:text-white transition-colors"
                >
                  Licences tiers
                </Link>
              </li>
              <li>
                <Link
                  href="/support"
                  className="hover:text-white transition-colors"
                >
                  Support
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* Barre inférieure (Copyright) */}
        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/50">
          <p>© {new Date().getFullYear()} Tchop Auto — Tous droits réservés.</p>
          <p className="flex items-center gap-1">
            Conçu avec soin et précision pour les passionnés d&apos;automobile.
          </p>
        </div>
      </div>
    </footer>
  );
}
