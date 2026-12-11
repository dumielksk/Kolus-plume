import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

// Retour du lien de connexion par e-mail ou de Google.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("suite") || "/outil";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/outil";
  if (code) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, url.origin));
  }
  return NextResponse.redirect(new URL("/connexion?erreur=lien", url.origin));
}
