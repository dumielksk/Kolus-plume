"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const redirect = () => `${window.location.origin}/auth/callback?suite=${encodeURIComponent(next)}`;

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const { error } = await supabaseBrowser().auth.signInWithOtp({ email, options: { emailRedirectTo: redirect() } });
    setState(error ? "error" : "sent");
  }

  async function google() {
    await supabaseBrowser().auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect() } });
  }

  if (state === "sent") {
    return <p className="notice ok">Lien envoyé à {email}. Ouvrez votre boîte mail et cliquez sur le lien pour vous connecter.</p>;
  }
  return (
    <div className="card" style={{ padding: 24 }}>
      <button type="button" className="btn outline" style={{ width: "100%" }} onClick={google}>Continuer avec Google</button>
      <p className="small" style={{ textAlign: "center", margin: "18px 0" }}>ou</p>
      <form onSubmit={sendLink}>
        <label className="field"><span>Adresse e-mail</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <button type="submit" className="btn primary" style={{ width: "100%" }} disabled={state === "sending"}>
          {state === "sending" ? "Envoi…" : "Recevoir le lien de connexion"}
        </button>
        {state === "error" && <p className="notice err" style={{ marginTop: 14 }}>L&apos;envoi a échoué. Vérifiez l&apos;adresse et réessayez.</p>}
      </form>
    </div>
  );
}
