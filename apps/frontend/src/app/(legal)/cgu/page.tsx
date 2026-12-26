import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "CGU / CGV | Tchop Auto",
  description:
    "Conditions Générales d'Utilisation et de Vente de la plateforme Tchop Auto.",
  alternates: { canonical: "/cgu" },
  robots: { index: true, follow: true },
};

export default function CguPage() {
  return (
    <LegalPage
      title="Conditions Générales d'Utilisation et de Vente"
      lastUpdated="24 décembre 2026"
    >
      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">1. Objet</h2>
        <p>
          Tchop Auto est une <strong>plateforme de mise en relation</strong>{" "}
          entre vendeurs (particuliers ou professionnels) et acheteurs de pièces
          détachées automobiles. Tchop Auto n&apos;est pas partie au contrat de
          vente conclu entre l&apos;acheteur et le vendeur.
        </p>
        <p className="text-sm text-foreground/60">
          Éditeur : Matteo DevWeb, développeur indépendant (activité en cours
          d&apos;immatriculation). Voir les{" "}
          <a href="/mentions-legales" className="text-primary hover:underline">
            mentions légales
          </a>{" "}
          pour les coordonnées complètes.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          2. Statut des vendeurs
        </h2>
        <p>
          Conformément à l&apos;article D111-8 du Code de la consommation, Tchop
          Auto indique pour chaque offre si le vendeur est un professionnel ou
          un consommateur/non-professionnel. Les vendeurs s&apos;engagent à
          déclarer leur statut réel.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          3. Compte utilisateur
        </h2>
        <p>
          La création d&apos;un compte est gratuite et requiert des informations
          exactes (email, nom, code postal, ville, région). L&apos;utilisateur
          est responsable de la confidentialité de ses identifiants.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          4. Annonces et contenus
        </h2>
        <p>
          L&apos;utilisateur s&apos;engage à publier des annonces conformes à la
          réglementation (pièces légales, descriptions exactes, photos
          authentiques). Tchop Auto se réserve le droit de modérer ou retirer
          toute annonce contraire aux présentes CGU.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          5. Messagerie
        </h2>
        <p>
          La messagerie permet aux acheteurs de contacter un vendeur pour une
          pièce donnée. Tout message injurieux, spam ou contraire à l&apos;ordre
          public peut entraîner la suspension du compte.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          6. Prix et paiement
        </h2>
        <p>
          Les prix sont fixés librement par les vendeurs. Tchop Auto
          n&apos;encaisse aucun paiement dans le cadre de la mise en relation :
          la transaction se déroule directement entre l&apos;acheteur et le
          vendeur.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          7. Droit de rétractation
        </h2>
        <p>
          Pour les ventes conclues entre un professionnel et un consommateur, le
          droit de rétractation de 14 jours s&apos;applique conformément au Code
          de la consommation. Pour les ventes entre particuliers, ce droit ne
          s&apos;applique pas, sauf accord contraire entre les parties.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          8. Responsabilité
        </h2>
        <p>
          Tchop Auto fournit un service de mise en relation et ne peut être tenu
          responsable des dommages résultant de la transaction entre
          l&apos;acheteur et le vendeur. Tchop Auto met en œuvre tous les moyens
          raisonnables pour assurer la disponibilité et la sécurité du service.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          9. Règlement des litiges
        </h2>
        <p>
          En cas de litige, les parties sont invitées à rechercher une solution
          amiable. Pour les litiges impliquant un consommateur et un
          professionnel, le consommateur peut recourir gratuitement à un
          médiateur de la consommation. Le médiateur désigné par Tchop Auto sera
          précisé ci-dessous dès l&apos;immatriculation de l&apos;activité.
        </p>
        <p className="text-sm text-foreground/60">
          Médiateur de la consommation : [à désigner — coordonnées publiées dès
          l&apos;immatriculation].
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-foreground mb-3">
          10. Modification des CGU
        </h2>
        <p>
          Tchop Auto se réserve le droit de modifier les présentes CGU à tout
          moment. Les utilisateurs seront informés par email ou notification
          dans un délai raisonnable avant l&apos;entrée en vigueur des
          modifications.
        </p>
      </section>
    </LegalPage>
  );
}
