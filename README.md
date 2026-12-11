# KOLUS Plume

Correcteur de style pour les textes en français : analyse gratuite des tournures artificielles, réécriture par Claude selon le type de document, vérification des chiffres, crédits payés par Orange Money ou MTN MoMo.

## Ce que contient le projet

| Partie | Fichier |
| --- | --- |
| Page d'accueil (piste B) | `src/app/page.tsx` |
| Outil : analyse, import Word/PDF, réécriture, vérification, export Word | `src/app/outil/` |
| Connexion par e-mail ou Google | `src/app/connexion/`, `src/app/auth/callback/` |
| Recharge par paiement manuel | `src/app/recharger/`, `src/app/api/purchases/` |
| Validation des paiements (admin) | `src/app/admin/`, `src/app/api/admin/purchases/` |
| Réécriture côté serveur | `src/app/api/rewrite/route.ts` |
| Détecteur de tics | `src/lib/detector.ts` |
| Consignes de réécriture | `src/lib/prompt.ts` |
| Vérification des chiffres | `src/lib/verify.ts` |
| Packs et photos | `src/lib/catalog.ts` |
| Base de données | `supabase/migrations/001_init.sql` |
| Tests | `tests/` (`npm test`) |

Les textes des utilisateurs ne sont jamais enregistrés : seuls le nombre de mots et les crédits utilisés le sont.

## Mise en ligne, pas à pas

### 1. Supabase
1. Créez un projet sur supabase.com (région la plus proche : Europe).
2. Ouvrez **SQL Editor**, collez tout le contenu de `supabase/migrations/001_init.sql` et lancez-le.
3. **Authentication > Providers** : activez **Email** (lien magique) et **Google** (identifiants Google Cloud, voir l'étape 3).
4. **Authentication > URL Configuration** : *Site URL* = l'adresse du site, et ajoutez `https://VOTRE-DOMAINE/auth/callback` dans *Redirect URLs*.
5. Notez l'URL du projet, la clé *publishable* et la clé *secret* (**Project Settings > API Keys**).

### 2. Anthropic
Sur console.anthropic.com : ajoutez un moyen de paiement et du crédit, puis créez une clé API.

### 3. Google (connexion « Continuer avec Google »)
Dans Google Cloud Console, créez un identifiant OAuth de type *Application Web* avec comme URI de redirection l'adresse de rappel indiquée par Supabase dans le réglage du fournisseur Google. Copiez l'ID et le secret dans Supabase.

### 4. Netlify
1. Le site est hébergé sur Netlify (projet `kolus-plume`), plan gratuit, usage commercial autorisé.
2. Dans **Project configuration > Environment variables**, ajoutez les variables de `.env.example` avec vos vraies valeurs. Ne les envoyez jamais par message.
3. **Forms** : activez la détection des formulaires (le formulaire de contact `/contact` en dépend), puis, dans **Forms > Notifications**, faites envoyer les messages vers votre boîte e-mail. Cette adresse reste privée : elle n'apparaît jamais sur le site.
4. Branchez plus tard votre nom de domaine dans **Domain management**.

### Anonymat de l'éditeur
Le site ne doit afficher aucun nom de personne. Il présente l'éditeur comme « KOLUS ». Restent hors du code : le nom du titulaire du compte Orange Money (visible par le payeur au moment du transfert), l'expéditeur des e-mails de connexion Supabase (à régler dans **Authentication > Emails**) et le nom de l'application dans l'écran de consentement Google (à régler sur « KOLUS Plume » dans Google Cloud). Gardez ce dépôt privé.

### 5. Devenir administrateur
Connectez-vous une première fois sur le site, puis dans le SQL Editor de Supabase :

```sql
update public.profiles set is_admin = true where email = 'votre@email';
```

La page `/admin` affiche alors les paiements à vérifier.

## Fonctionnement du paiement manuel

1. Le client choisit un pack sur `/recharger` et voit le numéro Orange Money ou MTN où envoyer le montant.
2. Il envoie l'argent, puis saisit son numéro et l'identifiant de transaction reçu par SMS.
3. Vous vérifiez sur votre téléphone que l'argent est arrivé avec ce même identifiant, puis vous cliquez sur **Valider et créditer** dans `/admin`.
4. Les crédits sont ajoutés aussitôt. Un même identifiant de transaction ne peut être déclaré qu'une fois.

Quand un agrégateur (PayCard, CinetPay) sera disponible, il remplacera les étapes 2 et 3 : la fonction `review_purchase` restera le seul point qui ajoute des crédits.

## Développement local

```bash
cp .env.example .env.local   # puis remplissez les valeurs
npm install
npm run dev                   # http://localhost:3000
npm test                      # détecteur, vérification, crédits et base de données
```

## Remplacer les photos

Les photos actuelles viennent d'Unsplash (licence gratuite, usage commercial autorisé). Pour mettre les vôtres, placez-les dans `public/photos/` et changez les adresses dans `src/lib/catalog.ts` (par exemple `src: "/photos/hero.jpg"`).
