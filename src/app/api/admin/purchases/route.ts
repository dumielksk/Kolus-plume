import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

// Validation ou refus d'un paiement déclaré. La fonction SQL vérifie elle-même que l'appelant est admin.
export async function POST(request: Request) {
  const supabase = await supabaseServer();
  const body = await request.json().catch(() => ({}));
  const { data, error } = await supabase.rpc("review_purchase", {
    p_id: String(body.id ?? ""),
    p_approve: body.approve === true,
    p_note: typeof body.note === "string" ? body.note : null,
  });
  if (error) {
    const status = error.message.includes("forbidden") ? 403 : 400;
    const message = error.message.includes("already_reviewed") ? "Ce paiement a déjà été traité." : status === 403 ? "Accès réservé." : "Action impossible.";
    return NextResponse.json({ error: "failed", message }, { status });
  }
  return NextResponse.json({ purchase: data });
}
