import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PAY_AND } from "@/lib/catalog";

export const metadata: Metadata = {
  title: { default: "KOLUS Plume, un français clair qui sonne comme vous", template: "%s | KOLUS Plume" },
  description:
    `KOLUS Plume repère les tournures artificielles de vos textes en français, les réécrit dans votre style et vérifie vos chiffres. Analyse gratuite, paiement ${PAY_AND}.`,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: { locale: "fr_FR", type: "website", siteName: "KOLUS Plume" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0f3d33" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,400&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
