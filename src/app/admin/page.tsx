import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TopBar from "@/components/TopBar";
import Review from "./Review";
import { supabaseServer } from "@/lib/supabase/server";
import { gnf } from "@/lib/catalog";

export const metadata: Metadata = { title: "Validation des paiements", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("profiles").select("is_admin, credits").eq("id", data.user!.id).single();
  if (!me?.is_admin) notFound();

  const { data: pending } = await supabase
    .from("purchases")
    .select("id, reference, credits, amount_gnf, operator, payer_phone, transaction_id, created_at, profiles!purchases_user_id_fkey(email)")
    .eq("status", "pending_review")
    .order("created_at", { ascending: true });

  const { data: recent } = await supabase
    .from("purchases")
    .select("id, reference, credits, amount_gnf, status, reviewed_at")
    .neq("status", "pending_review")
    .order("reviewed_at", { ascending: false })
    .limit(15);

  return (
    <div className="app">
      <TopBar credits={me.credits} email={data.user?.email} />
      <main>
        <h1 className="h-m" style={{ margin: "10px 0 8px" }}>Paiements à vérifier</h1>
        <p className="small" style={{ marginBottom: 22 }}>Vérifiez sur votre téléphone que le montant est bien arrivé, avec le même identifiant de transaction, avant de valider. La validation ajoute les crédits immédiatement.</p>
        {!pending || pending.length === 0 ? (
          <p className="notice ok">Aucun paiement en attente.</p>
        ) : (
          <div style={{ display: "grid", gap: 14 }}>
            {pending.map((p) => {
              const email = (p.profiles as unknown as { email: string } | null)?.email;
              return (
                <div key={p.id} className="card" style={{ padding: 20, display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ minWidth: 260 }}>
                    <div style={{ fontWeight: 700, fontSize: 18 }}>{gnf(p.amount_gnf)} <span className="small">pour {p.credits} crédits</span></div>
                    <div style={{ fontSize: 15, marginTop: 4 }}>{p.operator === "orange" ? "Orange Money" : "MTN MoMo"}, depuis {p.payer_phone}</div>
                    <div style={{ fontSize: 15 }}>Transaction : <strong>{p.transaction_id}</strong></div>
                    <div className="small">{p.reference}, {email}, {new Date(p.created_at).toLocaleString("fr-FR")}</div>
                  </div>
                  <Review id={p.id} />
                </div>
              );
            })}
          </div>
        )}
        {recent && recent.length > 0 && (
          <section style={{ marginTop: 36 }}>
            <h2 style={{ fontSize: 18, marginBottom: 10 }}>Derniers traités</h2>
            <div className="card" style={{ overflowX: "auto" }}>
              <table>
                <tbody>
                  {recent.map((r) => (
                    <tr key={r.id}><td>{r.reference}</td><td className="num">{gnf(r.amount_gnf)}</td><td><span className={`status ${r.status}`}>{r.status === "approved" ? "Validé" : "Refusé"}</span></td></tr>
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
