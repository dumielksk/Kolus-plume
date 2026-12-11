"use client";
import { useState } from "react";

const BEFORE =
  "Dans un monde où le numérique transforme tout, la télémédecine joue un rôle clé. Ce n'est pas qu'une simple innovation, c'est un véritable levier pour nos hôpitaux. Il est important de noter que 62 % des consultations de Kindia se font déjà par téléphone.";
const AFTER =
  "À Kindia, 62 % des consultations se font déjà par téléphone. La télémédecine permet à nos hôpitaux de suivre des patients qui ne peuvent pas se déplacer.";

export default function Compare() {
  const [pos, setPos] = useState(55);
  return (
    <div>
      <div className="compare">
        <div className="side">
          <div className="label" style={{ color: "var(--bad)" }}>Avant : score 92, sonne IA</div>
          <p style={{ color: "var(--muted)" }}>{BEFORE}</p>
        </div>
        <div className="side after" aria-hidden="true" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <div className="label" style={{ color: "#9fd8bf" }}>Après : score 6, naturel. Chiffres vérifiés.</div>
          <p>{AFTER}</p>
        </div>
        <div className="handle" aria-hidden="true" style={{ left: `${pos}%` }} />
      </div>
      <label htmlFor="curseur" className="small" style={{ display: "block", marginTop: 14 }}>
        Faites glisser : à gauche le texte d&apos;origine, à droite la version Plume
      </label>
      <input id="curseur" type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} />
      <p className="small" style={{ margin: "4px 0 0" }}>Exemple fictif rédigé pour la démonstration.</p>
    </div>
  );
}
