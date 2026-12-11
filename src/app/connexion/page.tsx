import type { Metadata } from "next";
import LoginForm from "./LoginForm";
import TopBar from "@/components/TopBar";

export const metadata: Metadata = { title: "Connexion" };

export default async function Page({ searchParams }: { searchParams: Promise<{ suite?: string; erreur?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="app">
      <TopBar />
      <main style={{ maxWidth: 480 }}>
        <h1 className="h-m" style={{ margin: "20px 0 10px" }}>Connexion</h1>
        <p className="small" style={{ marginBottom: 24 }}>Pas de mot de passe : recevez un lien par e-mail, ou utilisez votre compte Google. À la première connexion, 3 réécritures vous sont offertes.</p>
        {sp.erreur && <p className="notice err">Le lien de connexion a expiré ou n&apos;est plus valable. Demandez-en un nouveau.</p>}
        <LoginForm next={sp.suite || "/outil"} />
      </main>
    </div>
  );
}
