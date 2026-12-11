import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { OPERATORS, PAY_OR } from "@/lib/catalog";

const MESSAGES: Record<string, string> = {
  invalid_pack: "Ce pack n'existe pas.",
  invalid_operator: `Choisissez ${PAY_OR}.`,
  invalid_transaction: "Saisissez l'identifiant de transaction reçu par SMS.",
  invalid_phone: "Saisissez le numéro qui a envoyé le paiement.",
  too_many_pending: "Vous avez déjà 3 paiements en attente de vérification. Patientez avant d'en déclarer un autre.",
};

export async function POST(request: Request) {
  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "not_authenticated", message: "Connectez-vous d'abord." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  if (!OPERATORS.includes(body.operator)) return NextResponse.json({ error: "invalid_operator", message: MESSAGES.invalid_operator }, { status: 400 });
  const { data, error } = await supabase.rpc("create_purchase", {
    p_pack: String(body.pack ?? ""),
    p_operator: String(body.operator ?? ""),
    p_phone: String(body.phone ?? ""),
    p_transaction: String(body.transaction ?? ""),
  });
  if (error) {
    const code = Object.keys(MESSAGES).find((k) => error.message.includes(k));
    if (error.code === "23505") {
      return NextResponse.json({ error: "duplicate", message: "Cet identifiant de transaction a déjà été déclaré." }, { status: 409 });
    }
    return NextResponse.json({ error: code ?? "failed", message: code ? MESSAGES[code] : "Déclaration impossible. Réessayez." }, { status: 400 });
  }
  return NextResponse.json({ purchase: data });
}
