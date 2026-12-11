import Link from "next/link";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <div className="topbar"><nav className="nav"><Link href="/" className="brand">KOLUS Plume</Link></nav></div>
      <main className="band"><div className="wrap" style={{ maxWidth: 640, textAlign: "center" }}>
        <h1 className="h-m" style={{ marginBottom: 12 }}>Page introuvable</h1>
        <p>Cette page n&apos;existe pas ou a été déplacée.</p>
        <p style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 24 }}>
          <Link href="/" className="btn primary">Retour à l&apos;accueil</Link>
          <Link href="/outil" className="btn outline">Analyser un texte</Link>
        </p>
      </div></main>
      <Footer />
    </>
  );
}
