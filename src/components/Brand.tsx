import Link from "next/link";

export default function Brand() {
  return (
    <Link href="/" className="brand" aria-label="KOLUS Plume, accueil">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 4c-8 0-14 5-14 13v3" />
        <path d="M20 4c0 7-4 12-11 13" />
        <path d="M6 20l3-3" />
      </svg>
      <b>KOLUS</b>
      <span>PLUME</span>
    </Link>
  );
}
