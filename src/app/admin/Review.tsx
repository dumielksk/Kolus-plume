"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Review({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function send(approve: boolean) {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/purchases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, approve, note: approve ? null : note }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setError(data.message || "Action impossible."); return; }
    router.refresh();
  }

  if (rejecting) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 260 }}>
        <label className="field" style={{ margin: 0 }}><span>Motif du refus (visible par le client)</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Paiement introuvable sur le compte" />
        </label>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn dark" disabled={busy} onClick={() => send(false)}>Confirmer le refus</button>
          <button type="button" className="btn outline" onClick={() => setRejecting(false)}>Annuler</button>
        </div>
        {error && <p className="notice err">{error}</p>}
      </div>
    );
  }
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <button type="button" className="btn primary" disabled={busy} onClick={() => send(true)}>Valider et créditer</button>
      <button type="button" className="btn outline" disabled={busy} onClick={() => setRejecting(true)}>Refuser</button>
      {error && <p className="notice err" style={{ width: "100%" }}>{error}</p>}
    </div>
  );
}
