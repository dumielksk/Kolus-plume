import Link from "next/link";
import Brand from "@/components/Brand";
import Footer from "@/components/Footer";
import { PACKS, PAY_AND, PAY_OR, PHOTOS, gnf } from "@/lib/catalog";

const STEPS = [
  { t: "Collez ou importez", d: "Texte, Word ou PDF. L'analyse est gratuite, sans compte." },
  { t: "Lisez le diagnostic", d: "Chaque tournure artificielle est surlignée et expliquée." },
  { t: "Réécrivez", d: "Selon le type de document, dans votre style. 1 crédit pour 1 000 mots." },
  { t: "Vérifiez", d: "Chiffres, unités, valeurs de p et références comparés à l'original." },
];

const PEOPLE = [
  { p: PHOTOS.etudiants, t: "Étudiants", d: "Mémoires et thèses relus du début à la fin, sans toucher aux résultats." },
  { p: PHOTOS.medecins, t: "Médecins et chercheurs", d: "Articles, rapports et certificats, termes médicaux et valeurs conservés." },
  { p: PHOTOS.ong, t: "ONG et administrations", d: "Rapports pour les bailleurs et courriers officiels, formules d'usage respectées." },
];

const FAQ = [
  { q: "Quels fichiers puis-je importer ?", a: "Word (.docx), PDF avec texte sélectionnable, .txt et .md, ou un simple copier-coller." },
  { q: "Comment se passe le paiement ?", a: `Vous envoyez le montant du pack par ${PAY_OR}, puis vous saisissez l'identifiant de transaction reçu par SMS. Vos crédits sont ajoutés dès que le paiement est vérifié.` },
  { q: "Plume garde-t-il les expressions d'ici ?", a: "Oui. Plume corrige les tics des IA, pas le français d'Afrique de l'Ouest ni les formules administratives." },
  { q: "Un crédit, c'est combien de texte ?", a: "Une réécriture jusqu'à 1 000 mots, environ deux pages. Un texte de 2 500 mots utilise 3 crédits." },
];

export default function Home() {
  return (
    <>
      <nav className="nav" aria-label="Navigation principale">
        <Brand />
        <div className="links">
          <a href="#fonctionnement" className="hide-sm">Fonctionnement</a>
          <a href="#pour-qui" className="hide-sm">Pour qui</a>
          <a href="#tarifs">Tarifs</a>
          <Link href="/connexion" className="btn primary" style={{ minHeight: 44 }}>Se connecter</Link>
        </div>
      </nav>
      <section className="hero">
        <div className="copy">
          <span className="tag">Réécriture en français</span>
          <h1 className="h-xl" style={{ margin: "24px 0 20px" }}>Votre texte, votre voix, <span className="muted-word">en mieux.</span></h1>
          <p className="lead" style={{ margin: "0 0 30px", maxWidth: "34em" }}>Pour les étudiants, les médecins, les ONG et les administrations d&apos;Afrique francophone qui veulent un français clair, sans tournures artificielles.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link href="/outil" className="btn primary" style={{ minHeight: 54, fontSize: 17 }}>Analyser mon texte, gratuit</Link>
            <a href="#tarifs" className="btn outline" style={{ minHeight: 54, fontSize: 17 }}>Voir les tarifs</a>
          </div>
          <p className="small" style={{ margin: "16px 0 0" }}>{PAY_AND}. 3 réécritures offertes.</p>
        </div>
        <div className="mosaic">
          <div className="col">
            <div className="tile pad" style={{ background: "var(--lime)", minHeight: 210, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--green)" }}>Score de style</span>
              <span style={{ fontSize: 60, fontWeight: 600, letterSpacing: -2, lineHeight: 1 }}>92 <span style={{ fontSize: 22, color: "var(--green)" }}>→</span> 6</span>
              <span style={{ fontSize: 14, color: "var(--green)" }}>Avant et après une réécriture</span>
            </div>
            <div className="tile" style={{ height: 300 }}><img src={PHOTOS.hero.src} alt={PHOTOS.hero.alt} fetchPriority="high" /></div>
          </div>
          <div className="col">
            <div className="tile" style={{ height: 270 }}><img src={PHOTOS.conakry.src} alt={PHOTOS.conakry.alt} /></div>
            <div className="tile pad" style={{ background: "var(--white)" }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--green)" }}>Chiffres vérifiés</span>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, padding: "10px 0", borderBottom: "1px solid var(--sage-2)", marginTop: 6 }}><span>n = 214</span><span className="good">identique</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, padding: "10px 0", borderBottom: "1px solid var(--sage-2)" }}><span>p = 0,003</span><span className="good">identique</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, padding: "10px 0 0" }}><span>Réf. [12]</span><span className="bad">à vérifier</span></div>
            </div>
          </div>
        </div>
      </section>

      <section id="fonctionnement" className="band white">
        <div className="wrap">
          <h2 className="h-l" style={{ marginBottom: 10 }}>Voyez la différence</h2>
          <p className="lead" style={{ margin: "0 0 30px" }}>Le chiffre et le lieu restent, les formules creuses partent.</p>
          <div className="ba">
            <div style={{ background: "var(--sage)" }}>
              <span className="status rejected">Avant : score 92, sonne IA</span>
              <p style={{ color: "#2d3a26" }}>Dans un monde où le numérique transforme tout, la télémédecine joue un rôle clé. Ce n&apos;est pas qu&apos;une simple innovation, c&apos;est un véritable levier pour nos hôpitaux. Il est important de noter que 62 % des consultations de Kindia se font déjà par téléphone.</p>
            </div>
            <div style={{ background: "var(--green)", color: "#fff" }}>
              <span className="status" style={{ background: "var(--lime)", color: "var(--ink)" }}>Après : score 6, naturel. Chiffres vérifiés.</span>
              <p>À Kindia, 62 % des consultations se font déjà par téléphone. La télémédecine permet à nos hôpitaux de suivre des patients qui ne peuvent pas se déplacer.</p>
            </div>
          </div>
          <p className="small" style={{ margin: "12px 0 0" }}>Exemple fictif rédigé pour la démonstration.</p>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.t}><div className="n">{i + 1}</div><h3>{s.t}</h3><p>{s.d}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section id="pour-qui" className="band">
        <div className="wrap">
          <h2 className="h-l" style={{ marginBottom: 34 }}>Pour qui</h2>
          <div className="people">
            {PEOPLE.map(({ p, t, d }) => (
              <figure key={t}>
                <img src={p.src} alt={p.alt} loading="lazy" />
                <figcaption><h3>{t}</h3><p>{d}</p></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="band white">
        <div className="wrap row center">
          <div style={{ flex: "1 1 420px" }}>
            <h2 className="h-l" style={{ marginBottom: 18 }}>Vos chiffres restent vos chiffres</h2>
            <p className="lead" style={{ margin: 0 }}>Dans un mémoire ou un article médical, un pourcentage changé suffit à fausser un résultat. Après chaque réécriture, Plume compare les deux versions et vous montre ce qui a bougé.</p>
          </div>
          <div className="card" style={{ flex: "1 1 520px", padding: "10px 26px 14px", overflowX: "auto" }}>
            <table>
              <caption style={{ textAlign: "left", fontWeight: 600, padding: "16px 0 6px" }}>Contrôle après réécriture (exemple)</caption>
              <thead><tr><th scope="col">Élément</th><th scope="col" className="num">Original</th><th scope="col" className="num">Après</th></tr></thead>
              <tbody>
                <tr><td>Effectif</td><td className="num">n = 214</td><td className="num good">identique</td></tr>
                <tr><td>Valeur de p</td><td className="num">p = 0,003</td><td className="num good">identique</td></tr>
                <tr><td>Durée d&apos;ITT</td><td className="num">8 jours</td><td className="num good">identique</td></tr>
                <tr><td>Référence</td><td className="num">[12]</td><td className="num bad">disparue, à vérifier</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="tarifs" className="band mist">
        <div className="wrap">
          <div className="row end" style={{ marginBottom: 40 }}>
            <h2 className="h-l">Tarifs simples</h2>
            <p style={{ margin: 0, maxWidth: "32em", fontSize: 17, color: "var(--muted)" }}>Sans abonnement. Payez par {PAY_OR}. 1 crédit = une réécriture jusqu&apos;à 1 000 mots, et les crédits n&apos;expirent pas. L&apos;analyse est gratuite et 3 réécritures sont offertes à l&apos;inscription.</p>
          </div>
          <div className="prices">
            {PACKS.map((p) => (
              <div key={p.id} className={p.featured ? "featured" : ""}>
                <div style={{ fontSize: 15, fontWeight: p.featured ? 600 : 400, color: p.featured ? "var(--lime)" : "var(--soft)" }}>{p.credits} crédits{p.featured ? ", le plus choisi" : ""}</div>
                <div className="amount">{gnf(p.amount)}</div>
                <div className="meta">{p.use} {gnf(p.perCredit)} le crédit.</div>
                <Link href={`/recharger?pack=${p.id}`} className={`btn ${p.featured ? "lime" : "outline"}`}>Acheter</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap row">
          <div style={{ flex: "1 1 440px" }}>
            <h2 className="h-m" style={{ marginBottom: 18 }}>Ce que Plume ne fait pas</h2>
            <p className="lead" style={{ fontSize: 17 }}>Plume améliore un texte que vous avez écrit ou préparé. Il ne rédige pas votre mémoire à votre place, ne promet pas de tromper un détecteur et n&apos;efface pas les marques des outils d&apos;IA.</p>
            <p className="lead" style={{ fontSize: 17 }}>Vos documents ne sont pas conservés après traitement. Pour un dossier médical, retirez d&apos;abord ce qui identifie un patient.</p>
          </div>
          <div style={{ flex: "1 1 520px" }}>
            <h2 className="h-m" style={{ marginBottom: 8 }}>Questions fréquentes</h2>
            {FAQ.map((f) => (
              <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
            ))}
          </div>
        </div>
      </section>

      <div className="cta-wrap">
        <section className="cta">
          <div>
            <h2 className="h-l" style={{ marginBottom: 8 }}>Votre prochain texte commence ici.</h2>
            <p style={{ margin: 0, fontSize: 17, color: "#c9d3c1" }}>L&apos;analyse est gratuite et ne demande pas de compte.</p>
          </div>
          <Link href="/outil" className="btn lime" style={{ minHeight: 54, fontSize: 17 }}>Analyser mon texte</Link>
        </section>
      </div>

      <Footer withCredits />
    </>
  );
}
