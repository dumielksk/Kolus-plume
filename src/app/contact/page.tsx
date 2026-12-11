import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import ContactForm from "./ContactForm";

export const metadata: Metadata = { title: "Contact" };

export default function Page() {
  return (
    <>
      <div className="topbar"><nav className="nav"><Link href="/" className="brand">KOLUS Plume</Link></nav></div>
      <main className="band"><div className="wrap" style={{ maxWidth: 640 }}>
        <h1 className="h-m" style={{ marginBottom: 8 }}>Nous écrire</h1>
        <p style={{ marginTop: 0 }}>Une question sur un paiement, des crédits non reçus, un souci technique ? L&apos;équipe KOLUS Plume vous répond par e-mail.</p>
        <ContactForm />
      </div></main>
      <Footer />
    </>
  );
}
