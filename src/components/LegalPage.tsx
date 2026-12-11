import Link from "next/link";
import Footer from "@/components/Footer";

/** Mise en page commune des pages légales (CGU, confidentialité). */
export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <div className="topbar"><nav className="nav"><Link href="/" className="brand">KOLUS Plume</Link></nav></div>
      <main className="band"><article className="wrap legal" style={{ maxWidth: 760 }}>
        <h1 className="h-m" style={{ marginBottom: 8 }}>{title}</h1>
        <p className="small" style={{ marginTop: 0 }}>Dernière mise à jour : {updated}</p>
        {children}
      </article></main>
      <Footer />
    </>
  );
}

/** Lien vers le formulaire de contact (aucune adresse personnelle affichée). */
export function Contact() {
  return <Link href="/contact">notre formulaire de contact</Link>;
}
