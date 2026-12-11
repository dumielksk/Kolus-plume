export const WORDS_PER_CREDIT = 1000;
export const MAX_WORDS_PER_REQUEST = 6000;

export function countWords(text: string): number {
  return (text.match(/[\p{L}\p{N}'’-]+/gu) || []).length;
}

export function creditsFor(words: number): number {
  return Math.max(1, Math.ceil(words / WORDS_PER_CREDIT));
}

/** Découpe un texte long en morceaux d'environ maxWords mots, sans couper un paragraphe. */
export function chunk(text: string, maxWords = 1200): string[] {
  const paras = text.split(/\n\s*\n/);
  const out: string[] = [];
  let cur: string[] = [];
  let n = 0;
  for (const p of paras) {
    const w = (p.match(/\S+/g) || []).length;
    if (n + w > maxWords && cur.length) {
      out.push(cur.join("\n\n"));
      cur = [];
      n = 0;
    }
    cur.push(p);
    n += w;
  }
  if (cur.length) out.push(cur.join("\n\n"));
  return out;
}
