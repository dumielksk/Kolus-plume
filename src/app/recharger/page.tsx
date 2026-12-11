import type { Metadata } from "next";
import TopBar from "@/components/TopBar";
import Recharge from "./Recharge";
import { supabaseServer } from "@/lib/supabase/server";
import { gnf } from "@/lib/catalog";

export const metadata: Metadata = { title: "Recharger mes crédits" };
export const dynamic = "force-dynamic";

const LABEL: Record<string, string> = { pending_review: "En vérification", approved: "Validé", rejected: "Refusé" };

export default async function Page({ searchParams }: { searchParams: Promise<{ pack?: string }> }) {
  const sp = await searchParams;
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const uid = data.user!.id;
  const [{ data: profile }, { data: purchases }] = await Promise.all([
    supabase.from("profiles").select("credits").eq("id", uid).single(),
    supabase.from("purchases").select("id, reference, credits, amount_gnf, operator, status, admin_note, created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(10),
  ]);
  return (
    <div className="app">
      <TopBar credits={profile?.credits ?? 0} email={data.user?.email} />
      <main style={{ maxWidth: 760 }}>
        <h1 className="h-m" style={{ margin: "10px 0 8px" }}>Recharger mes crédits</h1>
        <p className="small" style={{ marginBottom: 24 }}>1 crédit = une réécriture jusqu&apos;à 1 000 mots. Les crédits n&apos;expirent pas.</p>
        <Recharge initialPack={sp.pack} />
        {purchases && purchases.length > 0 && (
          <section style={{ marginTop: 36 }}>
            <h2 style={{ fontSize: 18, marginBottom: 10 }}>Mes paiements</h2>
            <div className="card" style={{ overflowX: "auto" }}>
              <table>
                <thead><tr><th scope="col">Référence</th><th scope="col">Pack</th><th scope="col" className="num">Montant</th><th scope="col">Statut</th></tr></thead>
                <tbody>
                  {purchases.map((p) => (
                    <tr key={p.id}>
                      <td>{p.reference}</td>
                      <td>{p.credits} crédits, {p.operator === "orange" ? "Orange Money" : "MTN MoMo"}</td>
                      <td className="num">{gnf(p.amount_gnf)}</td>
                      <td><span className={`status ${p.status}`}>{LABEL[p.status] ?? p.status}</span>{p.admin_note ? <div className="small">{p.admin_note}</div> : null}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
