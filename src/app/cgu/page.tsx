import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";

export const metadata: Metadata = { title: "Conditions d'utilisation" };

// Contenu définitif rédigé à l'étape 6, à faire relire par un juriste avant le lancement.
export default function Page() {
  return (
    <>
      <div className="topbar"><nav className="nav"><Link href="/" className="brand">KOLUS Plume</Link></nav></div>
      <main className="band"><div className="wrap" style={{ maxWidth: 760 }}>
        <h1 className="h-m" style={{ marginBottom: 20 }}>Conditions d'utilisation</h1>
        <p className="notice info">Page en cours de rédaction.</p>
      </div></main>
      <Footer />
    </>
  );
}
