"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { analyse, verdict, type Range } from "@/lib/detector";
import { REGISTERS, type RegisterId } from "@/lib/prompt";
import { countWords, creditsFor, MAX_WORDS_PER_REQUEST } from "@/lib/text";
import type { Verification } from "@/lib/verify";
import { downloadDocx, readFile } from "./importFile";
import { supabaseBrowser } from "@/lib/supabase/client";

const SAMPLE =
  "Dans un monde où le numérique transforme tout, la télémédecine joue un rôle clé. Ce n'est pas qu'une simple innovation, c'est un véritable levier pour nos hôpitaux. Il est important de noter que 62 % des consultations de Kindia se font déjà par téléphone.";

type Result = { text: string; changes: string[]; verification: Verification; creditsUsed: number; creditsLeft: number | null };

function Highlighted({ text, ranges }: { text: string; ranges: Range[] }) {
  const parts: React.ReactNode[] = [];
  let pos = 0;
  [...ranges].sort((a, b) => a.s - b.s || b.e - a.e).forEach((r, i) => {
    if (r.s < pos) return;
    parts.push(text.slice(pos, r.s));
    parts.push(<mark key={i} className={`w${r.w}`} title={`${r.n} : ${r.c}`}>{text.slice(r.s, r.e)}</mark>);
    pos = r.e;
  });
  parts.push(text.slice(pos));
  return <>{parts}</>;
}

function ScoreRing({ score }: { score: number }) {
  const c = 2 * Math.PI * 42;
  const color = score < 25 ? "#17714a" : score < 50 ? "#c27a1f" : "#c2412a";
  return (
    <svg width="96" height="96" viewBox="0 0 104 104" role="img" aria-label={`Score ${score} sur 100`}>
      <circle cx="52" cy="52" r="42" fill="none" stroke="#e8eeea" strokeWidth="10" />
      <circle cx="52" cy="52" r="42" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(c * score) / 100} ${c}`} transform="rotate(-90 52 52)" />
      <text x="52" y="62" textAnchor="middle" fontSize="32" fill="#14160f" fontFamily="Figtree, sans-serif" fontWeight="600">{score}</text>
    </svg>
  );
}

export default function Tool({ signedIn, initialCredits }: { signedIn: boolean; initialCredits: number | null }) {
  const [text, setText] = useState(SAMPLE);
  const [register, setRegister] = useState<RegisterId>("auto");
  const [style, setStyle] = useState("");
  const [credits, setCredits] = useState(initialCredits);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileMsg, setFileMsg] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const a = useMemo(() => analyse(text), [text]);
  const words = countWords(text);
  const cost = creditsFor(words);
  const v = verdict(a.score);
  const groups = useMemo(() => {
    const g = new Map<string, { w: number; c: string; ex: Set<string> }>();
    a.extra.forEach((x) => g.set(x.n, { w: x.w, c: x.c, ex: new Set() }));
    a.ranges.forEach((r) => {
      const cur = g.get(r.n) ?? { w: r.w, c: r.c, ex: new Set<string>() };
      cur.ex.add(text.slice(r.s, r.e).trim());
      g.set(r.n, cur);
    });
    return [...g.entries()].sort((x, y) => y[1].w - x[1].w);
  }, [a, text]);

  async function onFile(f?: File) {
    if (!f) return;
    setError(null);
    setFileMsg(`Lecture de ${f.name}…`);
    try {
      const t = await readFile(f);
      setText(t);
      setResult(null);
      setFileMsg(`${f.name} importé, ${countWords(t)} mots.`);
    } catch (e) {
      setFileMsg(null);
      setError(e instanceof Error ? e.message : "Import impossible.");
    }
  }

  async function rewrite() {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const { data, error: fnError } = await supabaseBrowser().functions.invoke("rewrite", { body: { text, register, style } });
      if (fnError) {
        const ctx = (fnError as { context?: Response }).context;
        const detail = ctx ? await ctx.json().catch(() => null) : null;
        throw new Error(detail?.message || "La réécriture a échoué. Vérifiez votre connexion et réessayez.");
      }
      setResult(data);
      if (typeof data.creditsLeft === "number") setCredits(data.creditsLeft);
    } catch (e) {
      setError(e instanceof Error ? e.message : "La réécriture a échoué.");
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!result) return;
    try { await navigator.clipboard.writeText(result.text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  }

  const after = result ? analyse(result.text) : null;
  const notEnough = signedIn && credits !== null && credits < cost;
  const tooLong = words > MAX_WORDS_PER_REQUEST;

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "baseline", marginBottom: 20 }}>
        <h1 className="h-m">Analyser et réécrire</h1>
        <span className="small">{words} mots{words > 0 ? `, ${cost} crédit${cost > 1 ? "s" : ""} pour réécrire` : ""}</span>
      </div>

      <div className="layout">
        <section className="card" aria-label="Votre texte" style={{ flex: "1 1 640px", overflow: "hidden" }}>
          <div className="editor-box">
            <div className="editor-head">
              <label htmlFor="texte">Votre texte</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                <label htmlFor="type-doc" style={{ position: "absolute", left: -9999 }}>Type de document</label>
                <select id="type-doc" className="select" value={register} onChange={(e) => setRegister(e.target.value as RegisterId)}>
                  {(Object.keys(REGISTERS) as RegisterId[]).map((id) => (
                    <option key={id} value={id}>{REGISTERS[id].label}</option>
                  ))}
                </select>
                <input ref={fileRef} type="file" hidden accept=".docx,.doc,.pdf,.txt,.md" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
                <button type="button" className="chip" onClick={() => fileRef.current?.click()}>Importer Word ou PDF</button>
                {text && <button type="button" className="chip" onClick={() => { setText(""); setResult(null); }}>Effacer</button>}
              </div>
            </div>
            <textarea id="texte" className="editor" value={text} onChange={(e) => { setText(e.target.value); setResult(null); }} placeholder="Collez votre texte ici (Ctrl + V), ou importez un fichier Word ou PDF." />
          </div>
          {fileMsg && <p className="small" style={{ margin: "0 30px 12px" }}>{fileMsg}</p>}
          {text.trim() && (
            <div style={{ borderTop: "1px solid #e8eeea" }}>
              <div className="small" style={{ padding: "14px 30px 0", fontWeight: 600, color: "var(--ink)" }}>Tics repérés dans votre texte</div>
              <div className="proof" style={{ borderTop: 0, paddingTop: 8, maxHeight: 320 }} aria-label="Texte annoté"><Highlighted text={text} ranges={a.ranges} /></div>
            </div>
          )}
          <details style={{ padding: "6px 30px 16px", borderBottom: 0 }}>
            <summary style={{ fontSize: 15 }}>Ajouter un échantillon de votre style (facultatif)</summary>
            <textarea className="editor" style={{ minHeight: 110, padding: 12, fontSize: 16, border: "1px solid #c9d6cf", borderRadius: 8, marginTop: 10 }} value={style} onChange={(e) => setStyle(e.target.value)} placeholder="Collez un ou deux paragraphes que vous avez écrits seul." />
          </details>
          {tooLong && <p className="notice info" style={{ margin: "0 18px 12px" }}>Au-delà de {MAX_WORDS_PER_REQUEST.toLocaleString("fr-FR")} mots, réécrivez le document en plusieurs parties (par chapitre, par exemple).</p>}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between", padding: "16px 18px", borderTop: "1px solid #e8eeea", background: "#fafbfa" }}>
            <span className="small">Vos textes ne sont pas conservés.</span>
            {signedIn ? (
              notEnough ? (
                <Link href="/recharger" className="btn primary">Recharger pour réécrire ({cost} crédits)</Link>
              ) : (
                <button type="button" className="btn primary" onClick={rewrite} disabled={busy || words < 5 || tooLong}>
                  {busy ? "Réécriture en cours…" : `Réécrire pour ${cost} crédit${cost > 1 ? "s" : ""}`}
                </button>
              )
            ) : (
              <Link href="/connexion?suite=/outil" className="btn primary">Se connecter pour réécrire, 3 offertes</Link>
            )}
          </div>
        </section>

        <aside aria-label="Résultat" style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: 18 }} aria-live="polite">
          <div className="card" style={{ padding: 22, display: "flex", gap: 18, alignItems: "center" }}>
            <ScoreRing score={a.score} />
            <div>
              <div className="serif" style={{ fontSize: 30, lineHeight: 1 }}>{v.label}</div>
              <div className="small" style={{ marginTop: 6 }}>{a.ranges.length + a.extra.length} tic{a.ranges.length + a.extra.length > 1 ? "s" : ""} dans {words} mots. Le score mesure le style, pas l&apos;origine du texte.</div>
            </div>
          </div>

          {error && <p className="notice err" style={{ margin: 0 }}>{error}</p>}

          {result ? (
            <div style={{ background: "var(--green)", color: "#fff", borderRadius: 20, padding: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "var(--lime)" }}>Version Plume</span>
                <span style={{ fontSize: 14, color: "#c9dcd5" }}>Score {a.score} → {after?.score ?? "?"}</span>
              </div>
              <p style={{ margin: 0, fontFamily: "var(--text)", fontSize: 19, lineHeight: 1.65, whiteSpace: "pre-wrap" }}>{result.text}</p>
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--green-line)", fontSize: 14 }}>
                {result.verification.ok ? (
                  <p style={{ margin: 0, color: "var(--lime)" }}>Vérification réussie : {result.verification.checked} élément{result.verification.checked > 1 ? "s" : ""} chiffré{result.verification.checked > 1 ? "s" : ""} ou référencé{result.verification.checked > 1 ? "s" : ""} conservé{result.verification.checked > 1 ? "s" : ""}.</p>
                ) : (
                  <div style={{ background: "#fbe4df", color: "#7d2412", borderRadius: 6, padding: "10px 12px" }}>
                    <strong>À vérifier avant d&apos;utiliser ce texte :</strong>
                    <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                      {result.verification.missing.map((m) => <li key={"m" + m.value}>{m.kind} « {m.value} » absent ou modifié</li>)}
                      {result.verification.added.map((m) => <li key={"a" + m.value}>{m.kind} « {m.value} » ajouté</li>)}
                    </ul>
                  </div>
                )}
              </div>
              {result.changes.length > 0 && (
                <ul style={{ margin: "14px 0 0", paddingLeft: 18, fontSize: 14, color: "#c9dcd5" }}>{result.changes.map((c) => <li key={c}>{c}</li>)}</ul>
              )}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 }}>
                <button type="button" className="btn primary" onClick={copy}>{copied ? "Copié" : "Copier"}</button>
                <button type="button" className="btn outline" style={{ color: "#fff" }} onClick={() => downloadDocx(result.text)}>Télécharger en Word</button>
                <button type="button" className="btn" style={{ color: "#c9dcd5", textDecoration: "underline", padding: "0 6px" }} onClick={() => { setText(result.text); setResult(null); }}>Analyser cette version</button>
              </div>
            </div>
          ) : (
            <ol className="tics card" aria-label="Tics repérés">
              {groups.length === 0 ? (
                <li><div><div style={{ fontWeight: 600 }}>Aucun tic repéré</div><div className="small">Le texte ne contient aucun des motifs surveillés.</div></div></li>
              ) : groups.map(([name, g], i) => (
                <li key={name}>
                  <span className="serif" style={{ fontSize: 28, lineHeight: 0.9, color: "#c25a1f", width: 22 }}>{i + 1}</span>
                  <div>
                    <div style={{ fontWeight: 600 }}>{name}</div>
                    {g.ex.size > 0 && <div style={{ fontSize: 14, marginTop: 2 }}>{[...g.ex].slice(0, 3).map((e) => `« ${e} »`).join(", ")}</div>}
                    <div className="small" style={{ marginTop: 2 }}>{g.c}</div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>
    </>
  );
}
