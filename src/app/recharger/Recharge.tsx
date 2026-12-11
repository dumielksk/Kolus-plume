"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { OPERATORS, OPERATOR_NAME, PACKS, PAY, gnf, type Operator, type PackId } from "@/lib/catalog";

export default function Recharge({ initialPack }: { initialPack?: string }) {
  const router = useRouter();
  const [pack, setPack] = useState<PackId>((PACKS.find((p) => p.id === initialPack)?.id ?? "p40") as PackId);
  const [operator, setOperator] = useState<Operator>(OPERATORS[0] ?? "orange");
  const [phone, setPhone] = useState("");
  const [txn, setTxn] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ reference: string } | null>(null);
  const chosen = PACKS.find((p) => p.id === pack)!;
  const number = operator === "orange" ? PAY.orange : PAY.mtn;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/purchases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pack, operator, phone, transaction: txn }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setDone({ reference: data.purchase.reference });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Déclaration impossible.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="card" style={{ padding: 26 }}>
        <h2 className="serif" style={{ fontSize: 32, marginBottom: 8 }}>Paiement déclaré</h2>
        <p style={{ margin: "0 0 10px" }}>Référence <strong>{done.reference}</strong>. Nous vérifions la réception de {gnf(chosen.amount)} sur notre compte {OPERATOR_NAME[operator]}.</p>
        <p className="small" style={{ margin: 0 }}>Vos {chosen.credits} crédits seront ajoutés dès la vérification. Vous pouvez suivre le statut ci-dessous.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <fieldset className="card" style={{ padding: 22, margin: 0 }}>
        <legend style={{ fontWeight: 600, padding: "0 6px" }}>1. Choisissez un pack</legend>
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", marginTop: 8 }}>
          {PACKS.map((p) => (
            <button key={p.id} type="button" onClick={() => setPack(p.id)} aria-pressed={pack === p.id}
              style={{ textAlign: "left", cursor: "pointer", borderRadius: 18, padding: 16, border: pack === p.id ? "2px solid var(--green)" : "1px solid var(--line)", background: pack === p.id ? "var(--green)" : "#fff", color: pack === p.id ? "#fff" : "var(--ink)", font: "inherit" }}>
              <span style={{ display: "block", fontWeight: 600 }}>{p.credits} crédits{p.featured ? ", le plus choisi" : ""}</span>
              <span className="serif" style={{ display: "block", fontSize: 30, margin: "4px 0" }}>{gnf(p.amount)}</span>
              <span style={{ fontSize: 13, opacity: 0.8 }}>{gnf(p.perCredit)} le crédit</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="card" style={{ padding: 22, margin: 0 }}>
        <legend style={{ fontWeight: 600, padding: "0 6px" }}>2. Envoyez le paiement</legend>
        {OPERATORS.length === 0 && <p className="notice err">Le paiement n&apos;est pas encore ouvert. Revenez bientôt.</p>}
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: `repeat(${Math.max(1, OPERATORS.length)}, 1fr)`, margin: "8px 0 16px" }}>
          {OPERATORS.map((op) => (
            <button key={op} type="button" onClick={() => setOperator(op)} aria-pressed={operator === op}
              style={{ cursor: "pointer", minHeight: 64, borderRadius: 8, font: "600 16px var(--sans)", color: "#1a0b00", background: op === "orange" ? "#ff7900" : "#ffcc00", border: operator === op ? "3px solid var(--green)" : "3px solid transparent" }}>
              {OPERATOR_NAME[op]}
            </button>
          ))}
        </div>
        <div className="notice info">
          Envoyez <strong>{gnf(chosen.amount)}</strong> par {OPERATOR_NAME[operator]} au <strong>{number}</strong>. Gardez le SMS de confirmation : il contient l&apos;identifiant de la transaction.
        </div>
        <p className="small" style={{ margin: "10px 0 0" }}>Le nom affiché lors du transfert est celui du titulaire du compte marchand KOLUS.</p>
        <p className="small" style={{ margin: "6px 0 0" }}>Ne communiquez jamais votre code secret, à personne, même à KOLUS Plume.</p>
      </fieldset>

      <fieldset className="card" style={{ padding: 22, margin: 0 }}>
        <legend style={{ fontWeight: 600, padding: "0 6px" }}>3. Déclarez le paiement</legend>
        <label className="field"><span>Numéro qui a payé</span>
          <input type="tel" inputMode="tel" required autoComplete="tel" placeholder="+224 6XX XX XX XX" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="field"><span>Identifiant de la transaction (dans le SMS)</span>
          <input required minLength={4} maxLength={64} value={txn} onChange={(e) => setTxn(e.target.value)} />
        </label>
        {error && <p className="notice err">{error}</p>}
        <button type="submit" className="btn primary" disabled={busy || OPERATORS.length === 0} style={{ width: "100%" }}>{busy ? "Envoi…" : `J'ai payé ${gnf(chosen.amount)}`}</button>
      </fieldset>
    </form>
  );
}
