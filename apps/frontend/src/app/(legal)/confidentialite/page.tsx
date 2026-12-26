import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Politique de confidentialité | Tchop Auto",
  description:
    "Politique de confidentialité RGPD de Tchop Auto : données collectées, finalités, droits, conservation.",
  alternates: { canonical: "/confidentialite" },
  robots: { index: true, follow: true },
};

export default function ConfidentialitePage() {
  return (
    <LegalPage
      title="Politique de confidentialité"
      lastUpdated="24 décembre 2026"
    >
      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          1. Responsable du traitement
        </h2>
        <p>
          Le responsable du traitement des données personnelles collectées sur
          Tchop Auto est <strong>[Prénom Nom]</strong>, éditeur du site
          (activité en cours d&apos;immatriculation), joignable à{" "}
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
          2. Données collectées
        </h2>
        <p>Nous collectons les catégories de données suivantes :</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            <strong>Données d&apos;identité</strong> : nom, prénom, adresse
            email, mot de passe (haché avec bcrypt).
          </li>
          <li>
            <strong>Données de localisation</strong> : code postal, ville,
            région (obligatoires pour la mise en relation locale).
          </li>
          <li>
            <strong>Données de transaction</strong> : annonces publiées,
            messages échangés, contenu du panier.
          </li>
          <li>
            <strong>Données techniques</strong> : adresse IP, logs de connexion
            (sécurité, rate limiting).
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          3. Finalités et bases légales
        </h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>
            <strong>Gestion du compte et des annonces</strong> — exécution du
            contrat (art. 6.1.b RGPD).
          </li>
          <li>
            <strong>Mise en relation acheteur/vendeur</strong> — exécution du
            contrat.
          </li>
          <li>
            <strong>Sécurité (anti-spam, rate limiting)</strong> — intérêt
            légitime (art. 6.1.f).
          </li>
          <li>
            <strong>Obligations légales</strong> (conservation des logs) —
            obligation légale (art. 6.1.c).
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          4. Destinataires
        </h2>
        <p>
          Vos données sont accessibles uniquement à l&apos;éditeur du site et à
          ses sous-traitants techniques (hébergeur Vercel). Elles ne sont jamais
          vendues à des tiers.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          5. Durée de conservation
        </h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>Compte actif : jusqu&apos;à sa suppression.</li>
          <li>
            Compte supprimé (soft delete) : conservé 30 jours puis purgé
            définitivement (sauf obligation légale contraire).
          </li>
          <li>Logs de sécurité : 6 mois maximum.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          6. Vos droits
        </h2>
        <p>
          Conformément au RGPD, vous disposez des droits d&apos;accès, de
          rectification, d&apos;effacement, de limitation, d&apos;opposition et
          de portabilité. Vous pouvez les exercer à{" "}
          <a
            href="mailto:contact.matteo.devweb@gmail.com"
            className="text-primary hover:underline"
          >
            contact.matteo.devweb@gmail.com
          </a>
          . Vous pouvez également introduire une réclamation auprès de la CNIL
          (www.cnil.fr).
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          7. Transferts hors UE
        </h2>
        <p>
          L&apos;hébergeur Vercel Inc. étant établi aux États-Unis, certains
          traitements techniques peuvent impliquer un transfert hors UE encadré
          par des garanties appropriées (clauses contractuelles types de la
          Commission européenne).
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">8. Cookies</h2>
        <p>
          Tchop Auto utilise uniquement des cookies strictement nécessaires au
          fonctionnement (cookie d&apos;authentification HttpOnly). Aucun cookie
          publicitaire ou de tracking n&apos;est déposé sans votre consentement.
        </p>
      </section>
    </LegalPage>
  );
}
