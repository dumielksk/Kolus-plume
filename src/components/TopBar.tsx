import Link from "next/link";
import Brand from "@/components/Brand";

export default function TopBar({ credits, email }: { credits?: number | null; email?: string | null }) {
  return (
    <header className="topbar">
      <nav className="nav" aria-label="Compte">
        <Brand />
        <div className="links">
          {typeof credits === "number" ? (
            <>
              <span className="pill"><strong>{credits}</strong> crédit{credits > 1 ? "s" : ""}</span>
              <Link href="/recharger" className="btn primary" style={{ minHeight: 42 }}>Recharger</Link>
              <span className="hide-sm small">{email}</span>
            </>
          ) : (
            <Link href="/connexion" className="btn primary" style={{ minHeight: 42 }}>Se connecter</Link>
          )}
        </div>
      </nav>
    </header>
  );
}
