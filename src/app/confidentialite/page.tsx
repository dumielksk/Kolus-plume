import type { Metadata } from "next";
import LegalPage, { Contact } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Politique de confidentialité" };

// Texte à faire relire par un juriste avant le lancement officiel.
export default function Page() {
  return (
    <LegalPage title="Politique de confidentialité" updated="11 décembre 2026">
      <p>KOLUS Plume est édité par KOLUS. Cette page explique quelles données nous traitons, pourquoi, et comment exercer vos droits.</p>

      <h2>1. Ce que nous collectons</h2>
      <ul>
        <li><strong>Votre compte</strong> : votre adresse e-mail et, si vous vous connectez avec Google, le nom associé à ce compte.</li>
        <li><strong>Votre utilisation</strong> : le nombre de mots et de crédits de chaque réécriture, la date et le type de texte choisi.</li>
        <li><strong>Vos paiements</strong> : le pack choisi, l&apos;opérateur, le numéro qui a payé et l&apos;identifiant de la transaction.</li>
      </ul>

      <h2>2. Vos textes</h2>
      <p>L&apos;analyse gratuite se fait dans votre navigateur : le texte n&apos;est pas envoyé. Pour la réécriture, le texte est transmis à notre fournisseur d&apos;intelligence artificielle (Anthropic), uniquement pour produire le résultat. Nous n&apos;enregistrons pas vos textes ni les versions réécrites. Notre fournisseur ne les utilise pas pour entraîner ses modèles.</p>

      <h2>3. Pourquoi</h2>
      <p>Ces données servent à faire fonctionner votre compte, à décompter vos crédits, à vérifier vos paiements, à prévenir la fraude et à répondre à vos demandes. Nous ne les vendons pas et ne faisons pas de publicité ciblée.</p>

      <h2>4. Où elles sont hébergées</h2>
      <p>Le site est hébergé par Netlify. Les comptes, crédits et paiements sont stockés chez Supabase, dans un centre de données situé dans l&apos;Union européenne (Paris). Ces prestataires appliquent des mesures de sécurité reconnues.</p>

      <h2>5. Combien de temps</h2>
      <p>Nous gardons les données de votre compte tant qu&apos;il est actif, puis 12 mois après votre dernière connexion. Les traces de paiement sont gardées le temps nécessaire à la comptabilité et au règlement d&apos;un éventuel litige.</p>

      <h2>6. Vos droits</h2>
      <p>Vous pouvez demander à consulter, corriger ou supprimer vos données, ou fermer votre compte, en nous écrivant via <Contact />. Nous répondons sous 30 jours. La suppression du compte efface les crédits restants.</p>

      <h2>7. Cookies</h2>
      <p>Nous utilisons seulement les cookies nécessaires pour vous garder connecté. Aucun cookie publicitaire ni de mesure d&apos;audience.</p>
    </LegalPage>
  );
}
