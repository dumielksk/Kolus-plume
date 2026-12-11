import Link from "next/link";
import { PHOTOS } from "@/lib/catalog";

export default function Footer({ withCredits = false }: { withCredits?: boolean }) {
  return (
    <footer className="site">
      <div className="wrap" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 18 }}>
        <span>
          <b style={{ fontSize: 17, color: "var(--ink)", marginRight: 10 }}>KOLUS Plume</b>
          Une marque Kolus. Conakry, Guinée.
        </span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
          <Link href="/cgu">Conditions d&apos;utilisation</Link>
          <Link href="/confidentialite">Confidentialité</Link>
          {process.env.NEXT_PUBLIC_CONTACT_EMAIL && <span>Contact : {process.env.NEXT_PUBLIC_CONTACT_EMAIL}</span>}
        </div>
      </div>
      {withCredits && (
        <p className="wrap credits">
          Photos : {Object.values(PHOTOS).map((p, i) => (
            <span key={p.page}>{i > 0 && ", "}<a href={p.page}>{p.credit}</a></span>
          ))}{" "}sur Unsplash.
        </p>
      )}
    </footer>
  );
}
