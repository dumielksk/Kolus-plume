# KOLUS Plume : décisions validées

Chaque étape validée est figée. On ne revient pas dessus sauf demande explicite du fondateur.

## Étape 1 : offre (validée le 28/11/2026)

- Nom : KOLUS Plume (sans « Humaniseur »). Positionnement : qualité d'écriture en français, pas de contournement des détecteurs ni des filigranes.
- Marché : Afrique francophone, lancement en Guinée.
- Entreprise qui encaisse : enregistrée en Guinée.
- Paiement : mobile money via un agrégateur guinéen (Paycard ou CinetPay), Orange Money et MTN MoMo.
- Paiement au lancement (décidé le 28/11/2026) : MANUEL. Le client envoie le montant par Orange Money ou MTN au numéro marchand KOLUS avec une référence affichée, saisit l'ID de transaction, le fondateur valide dans un tableau de bord admin, les crédits sont ajoutés. Pas d'entreprise obligatoire pour démarrer ; agrégateur branché plus tard (statut entreprenant ou entreprise individuelle envisagé), sans changer le reste du site.
- Devise : GNF.
- Offre :
  - Détecteur de tics : gratuit.
  - 3 réécritures offertes à l'inscription.
  - Packs (prix relevés) : 20 000 GNF = 10 crédits ; 50 000 GNF = 40 crédits ; 120 000 GNF = 120 crédits (migration 004).
  - 1 crédit = 1 réécriture jusqu'à 1 000 mots.
- Modèle de réécriture : Claude Sonnet 5.5 (coût estimé ~200 GNF par crédit ; marge estimée 66 à 78 % après ~1,8 % de frais).
- Connexion : e-mail (lien magique) et Google.
- Direction visuelle (choisie le 28/11/2026, en attente de validation finale) : piste B « éditorial avec photos ». Blanc, vert forêt #0F3D33, orange #E2702C ; titres Instrument Serif, texte Inter, textes corrigés Newsreader ; photos plein écran.
- Stack : tout en code, Next.js + Supabase, hébergement Vercel (plan Pro pour l'usage commercial). Wix écarté le 28/11/2026 (option 3 choisie) : pas d'Orange Money ni de GNF chez Wix en Guinée.

## Anonymat de l'éditeur (exigence du fondateur, 10/12/2026)

- Aucun nom de personne sur le site, dans les pages légales, les e-mails ou les commits. L'éditeur est « KOLUS ».
- Contact uniquement par le formulaire /contact (Netlify Forms) : aucune adresse e-mail publique.
- Hébergement : Netlify (plan gratuit) au lieu de Vercel.
