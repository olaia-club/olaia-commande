import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";

import { supabasePublicEnv } from "@/lib/supabase/env";

import { estAllergene } from "./allergenes";
import { REGLAGES_PAR_DEFAUT, type FicheProduit, type Offre, type ReglagesIpad } from "./types";

/**
 * Lecture, côté iPad, de ce que l'équipe a saisi dans le back-office.
 * Clé publique (anon) : RLS ne laisse lire que ce qui doit s'afficher.
 * Mis en cache et rafraîchi dès qu'on enregistre dans le back-office.
 * Sans Supabase, ou si Supabase ne répond pas, l'iPad marche comme avant.
 */
export const TAGS = { fiches: "bo-fiches", offres: "bo-offres", reglages: "bo-reglages" } as const;

function clientPublic(): SupabaseClient | null {
  const env = supabasePublicEnv();
  if (!env) return null;
  return createClient(env.url, env.anonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}

type LigneFiche = { plat_id: string; allergenes: string[] | null; mis_en_avant: boolean };
type LigneOffre = { id: string; titre: string; texte: string | null; debut: string | null; fin: string | null; active: boolean };
type LigneReglages = { son: boolean; video_accueil: string | null; veille_secondes: number };

export const versFiche = (l: LigneFiche): FicheProduit => ({
  allergenes: l.allergenes ? l.allergenes.filter(estAllergene) : null,
  misEnAvant: l.mis_en_avant,
});
export const versOffre = (l: LigneOffre): Offre => ({ id: l.id, titre: l.titre, texte: l.texte, debut: l.debut, fin: l.fin, active: l.active });
export const versReglages = (l: LigneReglages | null): ReglagesIpad =>
  l ? { son: l.son, videoAccueil: l.video_accueil, veilleSecondes: l.veille_secondes } : REGLAGES_PAR_DEFAUT;

export async function lireFiches(): Promise<Record<string, FicheProduit>> {
  "use cache";
  cacheTag(TAGS.fiches);
  cacheLife("minutes");
  const sb = clientPublic();
  if (!sb) return {};
  const { data, error } = await sb.from("fiches_produit").select("plat_id, allergenes, mis_en_avant");
  if (error) throw new Error(error.message);
  return Object.fromEntries((data as LigneFiche[]).map((l) => [l.plat_id, versFiche(l)]));
}

/** Offres actives ; le filtre par date se fait au moment de l'affichage. */
export async function lireOffres(): Promise<Offre[]> {
  "use cache";
  cacheTag(TAGS.offres);
  cacheLife("minutes");
  const sb = clientPublic();
  if (!sb) return [];
  const { data, error } = await sb.from("offres").select("id, titre, texte, debut, fin, active").eq("active", true).order("cree_le", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as LigneOffre[]).map(versOffre);
}

export async function lireReglages(): Promise<ReglagesIpad> {
  "use cache";
  cacheTag(TAGS.reglages);
  cacheLife("minutes");
  const sb = clientPublic();
  if (!sb) return REGLAGES_PAR_DEFAUT;
  const { data, error } = await sb.from("reglages_ipad").select("son, video_accueil, veille_secondes").eq("id", 1).maybeSingle();
  if (error) throw new Error(error.message);
  return versReglages(data as LigneReglages | null);
}

/** Une erreur Supabase ne doit jamais bloquer une commande : on retombe sur l'état sans back-office. */
export async function sansBloquer<T>(lecture: () => Promise<T>, repli: T): Promise<T> {
  try {
    return await lecture();
  } catch {
    return repli;
  }
}
