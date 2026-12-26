import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Mentions légales | Tchop Auto",
  description:
    "Mentions légales de la plateforme Tchop Auto : éditeur, hébergeur, directeur de publication.",
  alternates: { canonical: "/mentions-legales" },
  robots: { index: true, follow: true },
};

export default function MentionsLegalesPage() {
  return (
    <LegalPage title="Mentions légales" lastUpdated="24 décembre 2026">
      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Éditeur du site
        </h2>
        <p>
          Le site <strong>Tchop Auto</strong> est édité par :
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <strong>Matteo DevWeb</strong>
          </li>
          <li>
            Développeur web indépendant — activité en cours
            d&apos;immatriculation en micro-entreprise
          </li>
          <li>
            <strong>Adresse professionnelle</strong> : France
          </li>
          <li>
            <strong>Email</strong> :{" "}
            <a
              href="mailto:contact.matteo.devweb@gmail.com"
              className="text-primary hover:underline"
            >
              contact.matteo.devweb@gmail.com
            </a>
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Immatriculation en cours
        </h2>
        <div className="p-4 rounded-lg bg-background border border-border">
          <p className="text-sm">
            <strong>Information transparente</strong> : l&apos;activité
            d&apos;édition du site Tchop Auto est actuellement en cours
            d&apos;immatriculation. Les mentions suivantes seront ajoutées dès
            obtention des numéros d&apos;identification :
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Directeur de la publication
        </h2>
        <p>
          <strong>Matteo DevWeb</strong>, joignable à l&apos;adresse email
          mentionnée ci-dessus.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">Hébergeur</h2>
        <p>Le site est hébergé par :</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <strong>Vercel Inc.</strong>
          </li>
          <li>440 N Barranca Ave #4133, Covina, CA 91723, États-Unis</li>
          <li>
            Site web :{" "}
            <a
              href="https://vercel.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              vercel.com
            </a>
          </li>
        </ul>
        <p className="text-sm text-foreground/60 mt-2">
          Pour l&apos;Union européenne, les coordonnées du représentant et du
          point de contact RGPD sont disponibles sur la page légale officielle
          de Vercel.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Propriété intellectuelle
        </h2>
        <p>
          L&apos;ensemble des éléments du site (textes, images, logos, code
          source, bases de données) est la propriété exclusive de Matteo DevWeb
          et protégé par le droit de la propriété intellectuelle. Toute
          reproduction, représentation, modification ou exploitation, totale ou
          partielle, sans autorisation écrite préalable est interdite.
        </p>
        <p className="text-sm text-foreground/60">
          Voir la page{" "}
          <a href="/licences" className="text-primary hover:underline">
            Licences
          </a>{" "}
          pour les conditions détaillées.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Données personnelles
        </h2>
        <p>
          Le traitement de vos données personnelles est décrit dans notre{" "}
          <a href="/confidentialite" className="text-primary hover:underline">
            Politique de confidentialité
          </a>
          .
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Liens hypertextes
        </h2>
        <p>
          Tchop Auto ne saurait être tenu responsable du contenu des sites
          externes vers lesquels des liens peuvent être proposés.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Droit applicable
        </h2>
        <p>
          Les présentes mentions légales sont soumises au droit français. En cas
          de litige, les tribunaux français seront seuls compétents.
        </p>
      </section>
    </LegalPage>
  );
}
