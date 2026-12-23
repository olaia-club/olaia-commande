import { createClient } from "@supabase/supabase-js";

import { TYPES_EVENEMENT } from "@/lib/stats/types";
import { supabasePublicEnv } from "@/lib/supabase/env";

/**
 * Reçoit les événements de l'appli iPad, par paquets, et les range dans
 * Supabase (table evenements, ajout seulement). Sans Supabase : rien n'est
 * gardé, l'iPad n'en est pas gêné.
 */
const types = new Set<string>(TYPES_EVENEMENT);
const texte = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
const fraction = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1 ? Math.round(v * 1000) / 1000 : null);
const montant = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && Math.abs(v) < 100_000 ? Math.round(v * 100) / 100 : null);

export async function POST(requete: Request): Promise<Response> {
  const env = supabasePublicEnv();
  if (!env) return new Response(null, { status: 204 });
  const corps = await requete.json().catch(() => null);
  const liste: unknown[] = Array.isArray(corps) ? corps.slice(0, 100) : [];
  const maintenant = Date.now();
  const lignes = liste.flatMap((brut) => {
    const e = (brut && typeof brut === "object" ? brut : {}) as Record<string, unknown>;
    const visite = texte(e.visite, 40);
    if (!visite || visite.length < 8 || typeof e.type !== "string" || !types.has(e.type)) return [];
    // L'heure de l'iPad, si elle est plausible (dans les dernières 24 h).
    const quand = typeof e.quand === "number" && e.quand <= maintenant + 60_000 && e.quand > maintenant - 86_400_000 ? e.quand : maintenant;
    return [
      {
        visite,
        type: e.type,
        ecran: texte(e.ecran, 80),
        cible: texte(e.cible, 80),
        x: fraction(e.x),
        y: fraction(e.y),
        valeur: montant(e.valeur),
        cree_le: new Date(quand).toISOString(),
      },
    ];
  });
  if (!lignes.length) return new Response(null, { status: 204 });
  const sb = createClient(env.url, env.anonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  const { error } = await sb.from("evenements").insert(lignes);
  if (error) console.error("[stats]", error.message);
  return new Response(null, { status: 204 });
}
