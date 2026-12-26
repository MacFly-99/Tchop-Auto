import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Licences | Tchop Auto",
  description:
    "Licence du projet Tchop Auto et résumé des licences open source utilisées.",
  alternates: { canonical: "/licences" },
  robots: { index: true, follow: true },
};

export default function LicencesPage() {
  return (
    <LegalPage title="Licences" lastUpdated="24 décembre 2026">
      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Licence du projet Tchop Auto
        </h2>
        <p>
          Le code source, le design, la charte graphique, les textes, les
          contenus et l&apos;ensemble des éléments originaux de la plateforme{" "}
          <strong>Tchop Auto</strong> sont la propriété exclusive de{" "}
          <strong>Matteo DevWeb</strong> et sont protégés par le droit
          d&apos;auteur.
        </p>
        <div className="mt-4 p-4 rounded-lg bg-background border border-border">
          <p className="font-bold text-foreground mb-2">Tous droits réservés</p>
          <p className="text-sm">
            Toute reproduction, distribution, modification, adaptation,
            traduction, décompilation, ingénierie inverse ou utilisation
            commerciale, totale ou partielle, du code source ou du contenu de
            Tchop Auto, sans autorisation écrite préalable, est strictement
            interdite et constitue une contrefaçon au sens des articles L335-2
            et suivants du Code de la propriété intellectuelle.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Ce qui est autorisé
        </h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            Consulter le site et utiliser ses fonctionnalités selon les CGU
          </li>
          <li>
            Partager des liens vers les pages publiques (réseaux sociaux, blogs,
            etc.)
          </li>
          <li>
            Télécharger les images de nos annonces publiques pour un usage
            personnel et non commercial
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Ce qui est interdit sans autorisation écrite
        </h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>Copier ou cloner le code source</li>
          <li>Redistribuer le code à des tiers</li>
          <li>Modifier ou créer des œuvres dérivées</li>
          <li>Utiliser le code ou le design à des fins commerciales</li>
          <li>
            Extraire massivement les données (scraping, bots, requêtes
            automatisées)
          </li>
        </ul>
        <p className="text-sm text-foreground/70 mt-2">
          Toute demande d&apos;autorisation peut être adressée à{" "}
          <a
            href="mailto:contact.matteo.devweb@gmail.com"
            className="text-primary hover:underline"
          >
            contact.matteo.devweb@gmail.com
          </a>
          .
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Logiciels open source utilisés
        </h2>
        <p>
          Tchop Auto s&apos;appuie sur des bibliothèques open source pour son
          fonctionnement. Nous remercions leurs auteurs et mainteneurs. Ces
          dépendances restent distribuées sous leur licence d&apos;origine —
          nous ne les revendiquons pas comme nôtres.
        </p>
        <p className="text-sm text-foreground/70">
          Les principales dépendances utilisent des licences permissives (MIT,
          BSD, Apache 2.0, ISC) compatibles avec notre distribution
          propriétaire.
        </p>
        <p>
          La liste détaillée est disponible sur la page{" "}
          <Link href="/licences-tiers" className="text-primary hover:underline">
            Licences tiers
          </Link>
          .
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Composants sous licence tierce (résumé)
        </h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <strong>Next.js</strong> — MIT License
          </li>
          <li>
            <strong>React</strong> — MIT License
          </li>
          <li>
            <strong>Tailwind CSS</strong> — MIT License
          </li>
          <li>
            <strong>FastAPI</strong> — MIT License
          </li>
          <li>
            <strong>SQLAlchemy</strong> — MIT License
          </li>
          <li>
            <strong>Alembic</strong> — MIT License
          </li>
          <li>
            <strong>Pydantic</strong> — MIT License
          </li>
          <li>
            <strong>Uvicorn</strong> — BSD License
          </li>
          <li>
            <strong>Recharts</strong> — MIT License
          </li>
          <li>
            <strong>Lucide Icons</strong> — ISC License
          </li>
        </ul>
        <p className="text-sm text-foreground/60">
          Les textes complets de ces licences sont disponibles dans les dépôts
          officiels de chaque projet et reproduits sur la page{" "}
          <Link href="/licences-tiers" className="text-primary hover:underline">
            Licences tiers
          </Link>
          .
        </p>
      </section>
    </LegalPage>
  );
}
