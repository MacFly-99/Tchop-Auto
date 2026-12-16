import type { Metadata } from "next";
import Link from "next/link";
import {
  Search,
  ShieldCheck,
  Package,
  MapPin,
  Users,
  MessageSquare,
  Handshake,
  Award,
  ArrowRight,
} from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tchop-auto.fr";

export const metadata: Metadata = {
  title: "À propos | Tchop Auto",
  description:
    "Découvrez la mission, les valeurs et l'histoire d'Tchop Auto, la plateforme française de référence pour l'achat et la vente de pièces détachées automobiles.",
  alternates: { canonical: "/a-propos" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "/a-propos",
    siteName: "Tchop Auto",
    title: "À propos de Tchop Auto",
    description:
      "Notre mission : connecter les passionnés d'automobile avec les bonnes pièces, au bon endroit et au bon prix.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "À propos de Tchop Auto",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "À propos de Tchop Auto",
    description:
      "Notre mission : connecter les passionnés d'automobile avec les bonnes pièces, au bon endroit et au bon prix.",
  },
};

// JSON-LD Organization — améliore la compréhension de l'entité par Google
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Tchop Auto",
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  description:
    "Plateforme française de vente de pièces détachées automobiles neuves et d'occasion.",
  areaServed: { "@type": "Country", name: "France" },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    email: "contact.matteo.devweb@gmail.com",
    availableLanguage: ["French"],
  },
};

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ==================== HERO ==================== */}
      <section className="relative overflow-hidden bg-card border-b border-border py-16 sm:py-24">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 pointer-events-none" />
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "À propos" }]} />

          <div className="max-w-3xl mx-auto text-center pt-8">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-foreground mb-4 uppercase italic">
              La passion auto,{" "}
              <span className="text-transparent bg-clip-text bg-linear-to-r from-orange-500 to-red-600">
                à portée de clic
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-foreground/70 max-w-2xl mx-auto leading-relaxed">
              Tchop Auto connecte les passionnés d&apos;automobile avec les
              bonnes pièces, au bon endroit et au bon prix.
            </p>
          </div>
        </div>
      </section>

      {/* ==================== MISSION ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-bold text-primary uppercase tracking-wider">
              Notre mission
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-foreground mt-2 mb-6 leading-tight">
              Rendre la pièce auto accessible à tous
            </h2>
            <div className="space-y-4 text-foreground/80 leading-relaxed">
              <p>
                Tchop Auto est né d&apos;un constat simple : trouver une pièce
                détachée adaptée à son véhicule relève souvent du parcours du
                combattant. Entre les sites étrangers, les prix opaques et les
                délais de livraison à rallonge, l&apos;expérience est frustrante
                pour les particuliers comme pour les professionnels.
              </p>
              <p>
                Nous avons imaginé une plateforme{" "}
                <strong className="text-foreground">100 % française</strong>,
                pensée par des passionnés d&apos;automobile pour des passionnés.
                Notre objectif : vous permettre de trouver, comparer et acquérir
                la pièce qu&apos;il vous faut, en toute confiance.
              </p>
              <p>
                Du freinage à la carrosserie, en passant par l&apos;éclairage et
                la suspension, nous référençons les pièces{" "}
                <strong className="text-foreground">
                  neuves, d&apos;occasion et reconditionnées
                </strong>{" "}
                des principales marques automobiles du marché français.
              </p>
            </div>
          </div>

          {/* ============================================
              IMAGE PLACEHOLDER #1 — À REMPLACER
              --------------------------------------------
              Instructions pour plus tard :
              1. Placer l'image dans apps/frontend/public/images/about-mission.jpg
              2. Importer Image : import Image from "next/image";
              3. Remplacer le <div> ci-dessous par :

              <Image
                src="/images/about-mission.jpg"
                alt="Atelier mécanique Tchop Auto"
                width={600}
                height={400}
                className="rounded-2xl shadow-lg w-full h-auto"
              />
              ============================================ */}
          <div className="aspect-3/2 bg-linear-to-br from-secondary/10 to-primary/10 border-2 border-dashed border-border rounded-2xl flex items-center justify-center">
            <div className="text-center">
              <Package className="w-12 h-12 text-foreground/20 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground/40">
                Image à venir
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== COMMENT ÇA MARCHE ==================== */}
      <section className="bg-card border-y border-border py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-bold text-primary uppercase tracking-wider">
              Comment ça marche
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-foreground mt-2">
              Simple, rapide, sécurisé
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {[
              {
                step: "01",
                icon: Search,
                title: "Trouvez votre pièce",
                text: "Utilisez nos filtres avancés par marque, modèle, catégorie et état pour identifier la pièce qu'il vous faut en quelques secondes.",
              },
              {
                step: "02",
                icon: MessageSquare,
                title: "Contactez le vendeur",
                text: "Échangez directement avec le vendeur via notre messagerie sécurisée. Posez vos questions, demandez des photos supplémentaires.",
              },
              {
                step: "03",
                icon: Handshake,
                title: "Réalisez la transaction",
                text: "Convenez d'un point de rencontre pour la remise en main propre ou choisissez la livraison. À vous de choisir.",
              },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="bg-background border border-border rounded-2xl p-6 h-full relative overflow-hidden">
                  <span className="text-7xl font-black text-primary/10 absolute top-3 right-4 leading-none select-none">
                    {item.step}
                  </span>
                  <div className="bg-primary/10 w-14 h-14 rounded-xl flex items-center justify-center mb-4 relative">
                    <item.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2 relative">
                    {item.title}
                  </h3>
                  <p className="text-sm text-foreground/70 leading-relaxed relative">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== VALEURS ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center mb-12">
          <span className="text-xs font-bold text-primary uppercase tracking-wider">
            Nos valeurs
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-foreground mt-2">
            Ce qui nous guide au quotidien
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: "Confiance",
              text: "Vos données sont protégées (conformité RGPD) et nos process de sécurité sont audités en continu. La transparence est notre priorité absolue.",
            },
            {
              icon: Award,
              title: "Qualité",
              text: "Chaque annonce est vérifiée par nos équipes. Nous mettons en avant des pièces fiables, adaptées à votre véhicule et à votre budget.",
            },
            {
              icon: MapPin,
              title: "Proximité",
              text: "Une plateforme française, des vendeurs partout en France, des rencontres en main propre pour réduire les délais et les coûts de transport.",
            },
          ].map((value) => (
            <div
              key={value.title}
              className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg hover:border-primary/50 transition-all"
            >
              <div className="bg-linear-to-br from-orange-500 to-red-600 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                <value.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">
                {value.title}
              </h3>
              <p className="text-sm text-foreground/70 leading-relaxed">
                {value.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== CHIFFRES CLÉS ==================== */}
      <section className="bg-card border-y border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Award, label: "Marques référencées", value: "10+" },
              { icon: Package, label: "Catégories de pièces", value: "5" },
              { icon: MapPin, label: "Régions couvertes", value: "13" },
              { icon: Users, label: "Commission sur les ventes", value: "0 €" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <stat.icon className="w-8 h-8 text-primary mx-auto mb-3" />
                <p className="text-3xl sm:text-4xl font-black text-foreground">
                  {stat.value}
                </p>
                <p className="text-sm text-foreground/60 mt-1 font-medium">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== HISTOIRE ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* ============================================
              IMAGE PLACEHOLDER #2 — À REMPLACER
              --------------------------------------------
              Instructions pour plus tard :
              1. Placer l'image dans apps/frontend/public/images/about-team.jpg
              2. Importer Image : import Image from "next/image";
              3. Remplacer le <div> ci-dessous par :

              <Image
                src="/images/about-team.jpg"
                alt="L'équipe Tchop Auto"
                width={600}
                height={400}
                className="rounded-2xl shadow-lg w-full h-auto"
              />
              ============================================ */}
          <div className="aspect-3/2 bg-linear-to-br from-primary/10 to-secondary/10 border-2 border-dashed border-border rounded-2xl flex items-center justify-center">
            <div className="text-center">
              <Users className="w-12 h-12 text-foreground/20 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground/40">
                Image à venir
              </p>
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-primary uppercase tracking-wider">
              Notre histoire
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-foreground mt-2 mb-6 leading-tight">
              Une aventure française, portée par la passion
            </h2>
            <div className="space-y-4 text-foreground/80 leading-relaxed">
              <p>
                Tchop Auto est le fruit d&apos;une équipe de développeurs et de
                passionnés d&apos;automobile qui ont voulu réinventer
                l&apos;expérience d&apos;achat de pièces détachées en France.
              </p>
              <p>
                Nous croyons qu&apos;une plateforme moderne peut concilier{" "}
                <strong className="text-foreground">simplicité</strong>,{" "}
                <strong className="text-foreground">sécurité</strong> et{" "}
                <strong className="text-foreground">accessibilité</strong>.
                Chaque fonctionnalité que nous développons répond à un besoin
                réel identifié sur le terrain.
              </p>
              <p>
                Que vous soyez mécanicien amateur, restaurateur de véhicules
                anciens ou simple conducteur cherchant à entretenir sa voiture
                sans se ruiner, Tchop Auto est fait pour vous.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CTA FINAL ==================== */}
      <section className="bg-linear-to-br from-orange-500 to-red-600 py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            Prêt à trouver votre pièce ?
          </h2>
          <p className="text-lg text-white/90 mb-8">
            Parcourez notre catalogue ou vendez vos pièces en quelques minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/catalogue"
              className="inline-flex items-center justify-center gap-2 bg-white text-primary px-6 py-3 rounded-lg font-bold hover:bg-white/90 transition-all shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-white"
            >
              Parcourir le catalogue <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/vendre"
              className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur border border-white/30 text-white px-6 py-3 rounded-lg font-bold hover:bg-white/20 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-white"
            >
              Vendre une pièce
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
