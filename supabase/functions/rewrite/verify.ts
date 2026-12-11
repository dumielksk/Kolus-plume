// Vérifie que la réécriture n'a perdu ni modifié aucun élément chiffré ou référencé.

export type CheckItem = { value: string; kind: string; before: number; after: number };
export type Verification = { ok: boolean; missing: CheckItem[]; added: CheckItem[]; checked: number };

const PATTERNS: { kind: string; re: RegExp }[] = [
  { kind: "valeur de p", re: /\bp\s*[<>=≤≥]\s*0?[.,]\d+/giu },
  { kind: "intervalle", re: /\bIC\s*(?:à\s*)?\d+\s*%/giu },
  { kind: "référence", re: /\[\d+(?:\s*[-–,]\s*\d+)*\]/gu },
  { kind: "citation", re: /\([\p{Lu}][\p{L}'’-]+(?:\s+et\s+al\.?|\s+et\s+[\p{Lu}][\p{L}'’-]+)?,\s*\d{4}[a-z]?\)/gu },
  { kind: "effectif", re: /\bn\s*=\s*\d[\d\s]*/giu },
  { kind: "nombre", re: /(?<![\p{L}\d])\d+(?:[\u202f\u00a0 .]\d{3})*(?:[.,]\d+)?(?:\s?(?:%|‰|mg|g|kg|ml|mL|l|cm|mm|km|m|h|min|j|jours?|mois|ans?|GNF|FCFA|€|\$|mmHg|°C))?(?![\p{L}\d])/gu },
];

function normalise(v: string): string {
  return v.replace(/\s+/g, " ").replace(/\u202f/g, " ").replace(/\s+%/, " %").trim().toLowerCase();
}

function extract(text: string): Map<string, { kind: string; count: number }> {
  const map = new Map<string, { kind: string; count: number }>();
  let rest = text;
  for (const { kind, re } of PATTERNS) {
    re.lastIndex = 0;
    rest = rest.replace(re, (m) => {
      const key = normalise(m);
      const cur = map.get(key);
      if (cur) cur.count++;
      else map.set(key, { kind, count: 1 });
      return " ";
    });
  }
  return map;
}

export function verifyRewrite(original: string, rewritten: string): Verification {
  const a = extract(original);
  const b = extract(rewritten);
  const missing: CheckItem[] = [];
  const added: CheckItem[] = [];
  for (const [value, { kind, count }] of a) {
    const after = b.get(value)?.count ?? 0;
    if (after < count) missing.push({ value, kind, before: count, after });
  }
  for (const [value, { kind, count }] of b) {
    const before = a.get(value)?.count ?? 0;
    if (count > before) added.push({ value, kind, before, after: count });
  }
  return { ok: missing.length === 0 && added.length === 0, missing, added, checked: a.size };
}
