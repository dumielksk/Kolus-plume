import type { Metadata } from "next";
import LegalPage, { Contact } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Conditions d'utilisation" };

// Texte à faire relire par un juriste avant le lancement officiel.
export default function Page() {
  return (
    <LegalPage title="Conditions d'utilisation" updated="11 décembre 2026">
      <h2>1. Le service</h2>
      <p>KOLUS Plume est un service en ligne édité par KOLUS, basé à Conakry (Guinée). Il propose une analyse gratuite des tournures qui donnent à un texte français un air artificiel, et une réécriture payante, en crédits, qui rend le texte plus naturel sans en changer le sens.</p>
      <p>KOLUS Plume améliore la qualité d&apos;écriture. Il ne garantit aucun résultat face à un logiciel de détection et n&apos;a pas pour but de contourner un tel logiciel.</p>

      <h2>2. Compte</h2>
      <p>La réécriture demande un compte, créé avec une adresse e-mail ou un compte Google. Vous êtes responsable de l&apos;accès à votre compte. Trois réécritures sont offertes à l&apos;inscription, une seule fois par personne.</p>

      <h2>3. Crédits et paiement</h2>
      <ul>
        <li>Une réécriture d&apos;un texte de 1 000 mots au plus coûte 1 crédit. Un texte plus long coûte un crédit par tranche de 1 000 mots.</li>
        <li>Les crédits s&apos;achètent en packs, payés en francs guinéens par mobile money. Les prix affichés sur la page de recharge font foi.</li>
        <li>Le paiement est vérifié à la main : après votre envoi, vous déclarez l&apos;identifiant de la transaction, et les crédits sont ajoutés dès que le paiement est confirmé, en général sous 24 heures.</li>
        <li>Une déclaration fausse ou un identifiant déjà utilisé est refusé. Les abus répétés entraînent la fermeture du compte.</li>
        <li>Les crédits achetés ne sont pas remboursables, sauf erreur de notre part (paiement reçu mais non crédité, crédit débité pour une réécriture qui a échoué). Une réécriture qui échoue pour une raison technique n&apos;est pas facturée.</li>
        <li>Les crédits n&apos;ont pas de date d&apos;expiration tant que le service existe.</li>
      </ul>

      <h2>4. Vos textes et votre responsabilité</h2>
      <p>Vous restez l&apos;auteur et le seul responsable des textes que vous soumettez et de l&apos;usage que vous faites du résultat. Relisez toujours le texte réécrit : il peut contenir des erreurs. KOLUS Plume signale les chiffres modifiés, mais ne vérifie pas l&apos;exactitude du contenu.</p>
      <p>Il est interdit d&apos;utiliser le service pour présenter comme personnel un travail qui ne l&apos;est pas lorsque le règlement de votre établissement ou de votre employeur l&apos;interdit, pour produire un contenu illégal, haineux ou trompeur, ou pour perturber le service.</p>

      <h2>5. Disponibilité</h2>
      <p>Nous faisons de notre mieux pour que le service fonctionne en continu, sans pouvoir le garantir. Il peut être interrompu pour maintenance ou en cas de panne d&apos;un prestataire. Notre responsabilité est limitée au montant des crédits payés au cours des trois derniers mois.</p>

      <h2>6. Modifications</h2>
      <p>Ces conditions et les prix peuvent évoluer. La version en vigueur est celle publiée sur cette page. Les crédits déjà achetés restent valables.</p>

      <h2>7. Droit applicable et contact</h2>
      <p>Ces conditions sont régies par le droit guinéen. Pour toute question ou réclamation, écrivez-nous via <Contact />. Nous cherchons d&apos;abord une solution à l&apos;amiable.</p>
    </LegalPage>
  );
}
