import { ImageResponse } from "next/og";

// Image d'aperçu affichée quand un lien vers le site est partagé (WhatsApp, Facebook, LinkedIn).
export const alt = "KOLUS Plume : un français clair qui sonne comme vous";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0F3D33", color: "#ffffff", padding: "72px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: 14, background: "#E2702C", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 700, color: "#0F3D33" }}>K</div>
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>KOLUS Plume</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>Votre texte, votre voix.</div>
          <div style={{ fontSize: 34, color: "#c9dcd5", lineHeight: 1.3 }}>Repérez les tournures artificielles, réécrivez en français clair, gardez vos chiffres.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#c9dcd5" }}>
          <span>Analyse gratuite</span>
          <span>Paiement Orange Money</span>
        </div>
      </div>
    ),
    size,
  );
}
