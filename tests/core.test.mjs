import test from "node:test";
import assert from "node:assert/strict";
const { analyse } = await import("../src/lib/detector.ts");
const { verifyRewrite } = await import("../src/lib/verify.ts");
const { chunk, countWords, creditsFor } = await import("../src/lib/text.ts");

test("le détecteur repère un texte plein de tics", () => {
  const a = analyse("Ce n'est pas qu'une simple innovation, c'est un véritable levier. Il est important de noter que de nombreuses études montrent son efficacité. En somme, l'avenir s'annonce prometteur. Souhaitez-vous que je développe ?");
  assert.ok(a.score >= 75, `score ${a.score}`);
});

test("le détecteur laisse un texte naturel à 0", () => {
  const a = analyse("Hier, j'ai vu trois patients aux urgences avant midi. Le premier avait une entorse banale. Le deuxième attendait depuis l'aube parce qu'aucun brancard n'était libre. Nous étions deux pour quarante lits.");
  assert.equal(a.score, 0);
});

test("la vérification détecte un chiffre modifié et une référence perdue", () => {
  const v = verifyRewrite("Sur 214 patients (n = 214), 62 % ont guéri, p = 0,003 [12].", "Sur 214 patients (n = 214), 64 % ont guéri, p = 0,003.");
  assert.equal(v.ok, false);
  assert.ok(v.missing.some((m) => m.value.includes("62")));
  assert.ok(v.missing.some((m) => m.kind === "référence"));
  assert.ok(v.added.some((m) => m.value.includes("64")));
});

test("la vérification accepte une reformulation fidèle", () => {
  const v = verifyRewrite("Il est important de noter que 62 % des consultations de Kindia se font par téléphone.", "À Kindia, 62 % des consultations se font par téléphone.");
  assert.equal(v.ok, true);
});

test("crédits et découpage", () => {
  assert.equal(creditsFor(1), 1);
  assert.equal(creditsFor(1000), 1);
  assert.equal(creditsFor(2500), 3);
  const long = Array.from({ length: 30 }, () => "mot ".repeat(100).trim()).join("\n\n");
  assert.equal(countWords(long), 3000);
  assert.equal(chunk(long, 1200).length, 3);
});

test("le détecteur ne pénalise pas un texte médical sobre ni une lettre de motivation classique", () => {
  const med = analyse("Nous avons inclus 214 patients admis aux urgences entre janvier et juin 2025. L'âge moyen était de 41 ans. La douleur thoracique était le premier motif de consultation (32 %). Le délai moyen de prise en charge a été de 47 minutes, avec de fortes variations selon l'heure d'arrivée. La nuit, un seul médecin assurait la garde.");
  const lettre = analyse("Madame, Monsieur, je me permets de vous adresser ma candidature au poste de médecin coordinateur. J'ai travaillé deux ans aux urgences. J'y ai appris à trier vite et à travailler avec peu de moyens. Veuillez agréer mes salutations distinguées.");
  assert.ok(med.score < 25, `médical ${med.score}`);
  assert.ok(lettre.score < 25, `lettre ${lettre.score}`);
});

test("le détecteur repère un paragraphe administratif gonflé", () => {
  const a = analyse("Au cœur des enjeux actuels, la formation des soignants constitue un levier essentiel. Force est de constater que les défis sont nombreux. Par ailleurs, il convient de souligner que cette démarche s'inscrit dans une dynamique globale, témoignant d'une volonté forte. N'hésitez pas à me contacter !");
  assert.ok(a.score >= 75, `score ${a.score}`);
  const kinds = new Set(a.ranges.map((r) => r.n));
  for (const k of ["Formule pseudo-profonde", "Reste de chatbot", "Verbe allongé"]) assert.ok(kinds.has(k), `manque : ${k}`);
});
