import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Support | Tchop Auto",
  description: "Support Tchop Auto : FAQ, contact, signalement et médiation.",
  alternates: { canonical: "/support" },
  robots: { index: true, follow: true },
};

export default function SupportPage() {
  return (
    <LegalPage title="Support" lastUpdated="24 décembre 2026">
      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Nous contacter
        </h2>
        <p>
          Pour toute question, vous pouvez nous écrire à{" "}
          <a
            href="mailto:contact.matteo.devweb@gmail.com"
            className="text-primary hover:underline"
          >
            contact.matteo.devweb@gmail.com
          </a>
          . Nous nous efforçons de répondre sous 48 heures ouvrées.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">FAQ rapide</h2>
        <div className="space-y-3">
          <details className="bg-background border border-border rounded-lg p-4">
            <summary className="font-bold cursor-pointer">
              Comment publier une annonce ?
            </summary>
            <p className="mt-2 text-sm">
              Créez un compte, cliquez sur « + Vendre » et remplissez le
              formulaire (titre, description, prix, catégorie, marque, modèle,
              localisation). Vous pourrez ajouter jusqu&apos;à 5 photos.
            </p>
          </details>
          <details className="bg-background border border-border rounded-lg p-4">
            <summary className="font-bold cursor-pointer">
              Comment contacter un vendeur ?
            </summary>
            <p className="mt-2 text-sm">
              Depuis la fiche d&apos;une pièce, cliquez sur « Contacter le
              vendeur ». Vous devez être connecté. La conversation s&apos;ouvre
              dans votre messagerie.
            </p>
          </details>
          <details className="bg-background border border-border rounded-lg p-4">
            <summary className="font-bold cursor-pointer">
              Tchop Auto encaisse-t-il les paiements ?
            </summary>
            <p className="mt-2 text-sm">
              Non. Tchop Auto est une plateforme de mise en relation. La
              transaction se déroule directement entre l&apos;acheteur et le
              vendeur.
            </p>
          </details>
          <details className="bg-background border border-border rounded-lg p-4">
            <summary className="font-bold cursor-pointer">
              Comment supprimer mon compte ?
            </summary>
            <p className="mt-2 text-sm">
              Rendez-vous dans « Paramètres » → « Zone de danger » → « Supprimer
              mon compte ». Vos annonces seront désactivées et vos données
              purgées après 30 jours.
            </p>
          </details>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Signaler un contenu
        </h2>
        <p>
          Pour signaler une annonce frauduleuse, un message abusif ou un
          comportement contraire aux CGU, écrivez-nous à{" "}
          <a
            href="mailto:contact.matteo.devweb@gmail.com"
            className="text-primary hover:underline"
          >
            contact.matteo.devweb@gmail.com
          </a>{" "}
          en précisant l&apos;URL concernée et les motifs du signalement. Nous
          nous engageons à traiter les signalements dans les meilleurs délais.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">Médiation</h2>
        <p>
          Conformément au Code de la consommation, l&apos;acheteur consommateur
          pourra recourir gratuitement à un médiateur de la consommation en cas
          de litige non résolu avec un vendeur professionnel. Les coordonnées du
          médiateur désigné par Tchop Auto seront publiées dès
          l&apos;immatriculation de l&apos;activité.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          Informations légales
        </h2>
        <p>
          Consultez nos{" "}
          <Link
            href="/mentions-legales"
            className="text-primary hover:underline"
          >
            mentions légales
          </Link>
          , notre{" "}
          <Link
            href="/confidentialite"
            className="text-primary hover:underline"
          >
            politique de confidentialité
          </Link>{" "}
          et nos{" "}
          <Link href="/cgu" className="text-primary hover:underline">
            CGU/CGV
          </Link>
          .
        </p>
      </section>
    </LegalPage>
  );
}
