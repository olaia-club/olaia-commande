import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type Membre = { email: string; id: string; supabase: SupabaseClient };

/**
 * Accès au back-office : un compte Supabase Auth inscrit dans la table equipe.
 * - Supabase pas branché : null (la page affiche comment le brancher).
 * - Pas connecté : retour à la connexion.
 * - Connecté mais pas dans l'équipe : page « accès refusé ».
 * Les règles RLS de Supabase refusent de toute façon les écritures hors équipe.
 */
export async function exigerMembre(): Promise<Membre | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/connexion");
  const { data } = await supabase.from("equipe").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!data) redirect("/admin/connexion?refuse=1");
  return { email: user.email ?? "", id: user.id, supabase };
}
