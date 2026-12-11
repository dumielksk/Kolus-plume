// Réécriture d'un texte : débit des crédits, appels à Claude, remboursement en cas d'échec.
// Tourne dans Supabase (Edge Function) pour échapper aux limites de durée des hébergeurs gratuits.
import { createClient } from "npm:@supabase/supabase-js@2";
import { buildPrompt, isRegister, parseAnswer, type RegisterId } from "./prompt.ts";
import { chunk, countWords, creditsFor, MAX_WORDS_PER_REQUEST } from "./text.ts";
import { verifyRewrite } from "./verify.ts";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const pick = (json: string | undefined, legacy: string | undefined) => {
  try { if (json) return JSON.parse(json)["default"] as string; } catch { /* clé absente */ }
  return legacy ?? "";
};
const PUBLISHABLE = pick(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS"), Deno.env.get("SUPABASE_ANON_KEY"));
const SECRET = pick(Deno.env.get("SUPABASE_SECRET_KEYS"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
const MODEL = Deno.env.get("ANTHROPIC_MODEL") || "claude-sonnet-5-5";
const CONCURRENCY = 3;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
}
const fail = (status: number, error: string, message: string) => reply(status, { error, message });

async function callClaude(prompt: string, apiKey: string): Promise<string> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: MODEL, max_tokens: 8000, messages: [{ role: "user", content: prompt }] }),
    });
    if (res.ok) {
      const data = await res.json();
      return (data.content ?? []).map((b: { type: string; text?: string }) => (b.type === "text" ? b.text ?? "" : "")).join("");
    }
    // Trop de requêtes ou surcharge : on attend puis on réessaie.
    if ((res.status === 429 || res.status === 529 || res.status >= 500) && attempt < 3) {
      const wait = Number(res.headers.get("retry-after")) || 4 * (attempt + 1);
      await new Promise((r) => setTimeout(r, Math.min(wait, 20) * 1000));
      continue;
    }
    throw new Error(`anthropic_${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  throw new Error("anthropic_retries_exhausted");
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method === "GET") {
    // Vérification de santé : indique seulement si la clé Anthropic est acceptée, sans jamais la révéler.
    const key = Deno.env.get("ANTHROPIC_API_KEY");
    if (!key) return reply(200, { anthropic: "missing" });
    const r = await fetch("https://api.anthropic.com/v1/models?limit=1", { headers: { "x-api-key": key, "anthropic-version": "2023-06-01" } });
    return reply(200, { anthropic: r.ok ? "ok" : `refused_${r.status}` });
  }
  if (req.method !== "POST") return fail(405, "method", "Méthode non autorisée.");

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const supabase = createClient(URL_, PUBLISHABLE, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: auth } = await supabase.auth.getUser(token);
  if (!auth?.user) return fail(401, "not_authenticated", "Connectez-vous pour réécrire un texte.");

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return fail(503, "not_configured", "La réécriture n'est pas encore activée. Réessayez plus tard.");

  let body: { text?: unknown; register?: unknown; style?: unknown };
  try { body = await req.json(); } catch { return fail(400, "bad_request", "Requête illisible."); }
  const text = typeof body.text === "string" ? body.text.trim() : "";
  const register: RegisterId = isRegister(body.register) ? body.register : "auto";
  const style = typeof body.style === "string" ? body.style.slice(0, 4000) : "";
  const words = countWords(text);
  if (words < 5) return fail(400, "too_short", "Le texte est trop court pour être réécrit.");
  if (words > MAX_WORDS_PER_REQUEST) {
    return fail(400, "too_long", `Au-delà de ${MAX_WORDS_PER_REQUEST} mots, découpez le document en plusieurs envois.`);
  }

  const credits = creditsFor(words);
  const { data: rewriteId, error: debitError } = await supabase.rpc("consume_credits", { p_credits: credits, p_words: words, p_register: register });
  if (debitError) {
    if (debitError.message.includes("insufficient_credits")) {
      return fail(402, "insufficient_credits", `Ce texte demande ${credits} crédit${credits > 1 ? "s" : ""}. Rechargez votre compte pour continuer.`);
    }
    return fail(500, "debit_failed", "Impossible de débiter les crédits. Réessayez.");
  }

  const admin = createClient(URL_, SECRET, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    const parts = chunk(text, 1200);
    const answers = await mapLimit(parts, CONCURRENCY, async (part, i) => {
      const raw = await callClaude(buildPrompt({ text: part, register, style, part: { i: i + 1, n: parts.length } }), apiKey);
      const parsed = parseAnswer(raw);
      if (!parsed.text) throw new Error("empty_answer");
      return parsed;
    });
    const result = answers.map((a) => a.text).join("\n\n");
    await admin.rpc("finish_rewrite", { p_rewrite: rewriteId, p_success: true });
    const { data: profile } = await supabase.from("profiles").select("credits").eq("id", auth.user.id).single();
    return reply(200, {
      text: result,
      changes: [...new Set(answers.flatMap((a) => a.changes))].slice(0, 10),
      verification: verifyRewrite(text, result),
      creditsUsed: credits,
      creditsLeft: profile?.credits ?? null,
    });
  } catch (err) {
    console.error("rewrite_failed", err);
    await admin.rpc("finish_rewrite", { p_rewrite: rewriteId, p_success: false });
    return fail(502, "rewrite_failed", "La réécriture a échoué. Vos crédits ont été rendus. Réessayez dans un instant.");
  }
});
