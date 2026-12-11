"use client";
import { useState } from "react";

const SUJETS = ["Question sur un paiement", "Crédits non reçus", "Problème technique", "Données personnelles", "Autre"];

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "busy" | "ok" | "err">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("busy");
    try {
      const res = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(e.currentTarget) as unknown as Record<string, string>).toString(),
      });
      setStatus(res.ok ? "ok" : "err");
    } catch {
      setStatus("err");
    }
  }

  if (status === "ok") {
    return <p className="notice ok">Message envoyé. Nous vous répondons à l&apos;adresse indiquée, en général sous 48 heures.</p>;
  }

  return (
    <form name="contact" method="POST" onSubmit={submit} className="card" style={{ padding: 22, display: "grid", gap: 4 }}>
      <input type="hidden" name="form-name" value="contact" />
      <input type="hidden" name="subject" value="KOLUS Plume : nouveau message (%{submissionId})" />
      <p hidden><label>Ne pas remplir <input name="bot-field" /></label></p>
      <label className="field"><span>Sujet</span>
        <select name="sujet" required defaultValue="">
          <option value="" disabled>Choisissez</option>
          {SUJETS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label className="field"><span>Votre adresse e-mail</span>
        <input type="email" name="email" required autoComplete="email" />
      </label>
      <label className="field"><span>Message</span>
        <textarea name="message" required minLength={10} maxLength={4000} rows={6} placeholder="Pour un paiement, indiquez la référence PL-… et l'identifiant de transaction." />
      </label>
      {status === "err" && <p className="notice err">L&apos;envoi a échoué. Vérifiez votre connexion et réessayez.</p>}
      <button type="submit" className="btn primary" disabled={status === "busy"}>{status === "busy" ? "Envoi…" : "Envoyer"}</button>
    </form>
  );
}
