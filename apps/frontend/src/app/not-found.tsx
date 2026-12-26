import Link from "next/link";
import { Home, Search, ArrowRight, Wrench, MapPin } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full text-center">
        {/* Big 404 */}
        <div className="relative mb-6">
          <p className="text-8xl sm:text-9xl font-black text-transparent bg-clip-text bg-linear-to-br from-orange-500 to-red-600 leading-none select-none">
            404
          </p>
          <p className="text-sm sm:text-base font-bold uppercase tracking-[0.3em] text-foreground/40 mt-3">
            Pièce introuvable
          </p>
        </div>

        {/* Message */}
        <h1 className="text-2xl sm:text-3xl font-black text-foreground mb-3">
          Cette page a pris la route
        </h1>
        <p className="text-foreground/60 mb-8 max-w-md mx-auto">
          Le lien que vous avez suivi est peut-être cassé, ou la page a été
          déplacée. Pas de panique — on vous aide à retrouver votre chemin.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 bg-linear-to-r from-orange-500 to-red-600 text-white px-6 py-3 rounded-xl font-bold shadow-md shadow-orange-500/20 hover:opacity-90 transition-all"
          >
            <Home className="w-4 h-4" /> Retour à l&apos;accueil
          </Link>
          <Link
            href="/catalogue"
            className="inline-flex items-center justify-center gap-2 bg-card border border-border text-foreground px-6 py-3 rounded-xl font-bold hover:border-primary/50 hover:bg-background transition-all"
          >
            <Search className="w-4 h-4" /> Parcourir le catalogue
          </Link>
        </div>

        {/* Suggestions */}
        <div className="bg-card border border-border rounded-2xl p-6 text-left">
          <p className="text-sm font-bold uppercase tracking-wider text-foreground/60 mb-4 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-primary" /> Vous cherchiez peut-être
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <Link
              href="/catalogue?condition=occasion"
              className="flex items-center gap-2 text-foreground/80 hover:text-primary transition-colors"
            >
              <ArrowRight className="w-4 h-4 text-primary shrink-0" /> Pièces
              d&apos;occasion
            </Link>
            <Link
              href="/catalogue?category_id=1"
              className="flex items-center gap-2 text-foreground/80 hover:text-primary transition-colors"
            >
              <ArrowRight className="w-4 h-4 text-primary shrink-0" /> Freinage
            </Link>
            <Link
              href="/vendre"
              className="flex items-center gap-2 text-foreground/80 hover:text-primary transition-colors"
            >
              <ArrowRight className="w-4 h-4 text-primary shrink-0" /> Vendre
              une pièce
            </Link>
            <Link
              href="/support"
              className="flex items-center gap-2 text-foreground/80 hover:text-primary transition-colors"
            >
              <ArrowRight className="w-4 h-4 text-primary shrink-0" />
              Contacter le support
            </Link>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-xs text-foreground/40 mt-8 flex items-center justify-center gap-1.5">
          <MapPin className="w-3 h-3" /> Tchop Auto — la pièce qu&apos;il vous
          faut, au bon endroit.
        </p>
      </div>
    </div>
  );
}
