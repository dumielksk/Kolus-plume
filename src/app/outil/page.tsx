import type { Metadata } from "next";
import TopBar from "@/components/TopBar";
import Tool from "./Tool";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Analyser et réécrire un texte" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  let credits: number | null = null;
  if (data.user) {
    const { data: profile } = await supabase.from("profiles").select("credits").eq("id", data.user.id).single();
    credits = profile?.credits ?? 0;
  }
  return (
    <div className="app">
      <TopBar credits={credits} email={data.user?.email} />
      <main>
        <Tool signedIn={!!data.user} initialCredits={credits} />
      </main>
    </div>
  );
}
