// Packs (doivent correspondre à la table public.packs) et photos du site.

export const PACKS = [
  { id: "p10", credits: 10, amount: 20000, perCredit: 2000, use: "Une lettre, un courrier, quelques articles.", featured: false },
  { id: "p40", credits: 40, amount: 50000, perCredit: 1250, use: "Un mémoire de 40 000 mots en entier.", featured: true },
  { id: "p120", credits: 120, amount: 120000, perCredit: 1000, use: "Une équipe, une ONG ou un service qui rédige chaque semaine.", featured: false },
] as const;

export type PackId = (typeof PACKS)[number]["id"];

export function gnf(n: number): string {
  return new Intl.NumberFormat("fr-FR").format(n).replace(/ | /g, " ") + " GNF";
}

// Photos libres de droits (licence Unsplash). Remplacez-les par vos propres photos quand vous les aurez.
const u = (id: string, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

export const PHOTOS = {
  hero: { src: u("photo-1739301674006-75fe9653368f", 2000), alt: "Une jeune femme lit attentivement un document à une table", credit: "Ninthgrid", page: "https://unsplash.com/photos/GhRO_RkDPlc" },
  etudiants: { src: u("photo-1739287088633-deeec279347e", 900), alt: "Deux étudiants lisent leurs livres", credit: "Ninthgrid", page: "https://unsplash.com/photos/anoe9PIM7eI" },
  medecins: { src: u("photo-1521089542882-2e5f5df7cae7", 900), alt: "Un stéthoscope de médecin", credit: "Hush Naidoo Jade Photography", page: "https://unsplash.com/photos/5HrQmJkIP_U" },
  ong: { src: u("photo-1739298061707-cefee19941b7", 900), alt: "Une équipe en réunion autour d'une table", credit: "Ninthgrid", page: "https://unsplash.com/photos/AekHsx1SxXQ" },
  conakry: { src: u("photo-1621862681383-11bfff7588e7", 2000), alt: "Le front de mer à Conakry", credit: "Kurt Cotoaga", page: "https://unsplash.com/photos/5Hy1HNPJjcU" },
} as const;

export const PAY = {
  recipient: process.env.NEXT_PUBLIC_PAY_RECIPIENT_NAME || "[NOM DU BÉNÉFICIAIRE]",
  orange: process.env.NEXT_PUBLIC_PAY_ORANGE_NUMBER || "",
  mtn: process.env.NEXT_PUBLIC_PAY_MTN_NUMBER || "",
};

export type Operator = "orange" | "mtn";
export const OPERATOR_NAME: Record<Operator, string> = { orange: "Orange Money", mtn: "MTN MoMo" };
/** Moyens de paiement réellement proposés : ceux dont le numéro est renseigné. */
export const OPERATORS: Operator[] = (["orange", "mtn"] as Operator[]).filter((op) => PAY[op]);
const names = OPERATORS.map((op) => OPERATOR_NAME[op]);
/** « Orange Money » ou « Orange Money et MTN MoMo » selon les numéros renseignés. */
export const PAY_AND = names.length ? names.join(" et ") : "mobile money";
export const PAY_OR = names.length ? names.join(" ou ") : "mobile money";
