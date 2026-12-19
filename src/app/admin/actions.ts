"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { estAllergene } from "@/lib/back-office/allergenes";
import { TAGS } from "@/lib/back-office/lecture";
import { exigerMembre } from "@/lib/back-office/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type Resultat = { ok: true } | { ok: false; message: string };

const ERREUR_SUPABASE = "Supabase n'est pas encore branché.";

// ——— Connexion ———

export async function seConnecter(_avant: Resultat | null, form: FormData): Promise<Resultat> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: ERREUR_SUPABASE };
  const email = String(form.get("email") ?? "").trim();
  const motDePasse = String(form.get("mot_de_passe") ?? "");
  if (!email || !motDePasse) return { ok: false, message: "Entre ton adresse et ton mot de passe." };
  const { error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });
  if (error) return { ok: false, message: "Adresse ou mot de passe incorrect." };
  // Pas de redirect() ici : la page suivante doit lire le nouveau cookie de session,
  // le navigateur recharge donc /admin lui-même (voir FormulaireConnexion).
  return { ok: true };
}

export async function seDeconnecter() {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  revalidatePath("/admin", "layout");
  redirect("/admin/connexion");
}

// ——— Produits ———

export async function enregistrerFiche(platId: string, changement: { allergenes?: string[] | null; misEnAvant?: boolean }): Promise<Resultat> {
  const membre = await exigerMembre();
  if (!membre) return { ok: false, message: ERREUR_SUPABASE };
  if (!platId || platId.length > 200) return { ok: false, message: "Produit inconnu." };

  const ligne: Record<string, unknown> = { plat_id: platId, maj_le: new Date().toISOString(), maj_par: membre.id };
  if (changement.allergenes !== undefined) {
    if (changement.allergenes && !changement.allergenes.every(estAllergene)) return { ok: false, message: "Allergène inconnu." };
    ligne.allergenes = changement.allergenes ? [...new Set(changement.allergenes)] : null;
  }
  if (changement.misEnAvant !== undefined) ligne.mis_en_avant = changement.misEnAvant;

  const { error } = await membre.supabase.from("fiches_produit").upsert(ligne, { onConflict: "plat_id" });
  if (error) return { ok: false, message: `Pas enregistré : ${error.message}` };
  updateTag(TAGS.fiches);
  return { ok: true };
}

// ——— Offres ———

const dateOuNull = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
};

export async function creerOffre(_avant: Resultat | null, form: FormData): Promise<Resultat> {
  const membre = await exigerMembre();
  if (!membre) return { ok: false, message: ERREUR_SUPABASE };
  const titre = String(form.get("titre") ?? "").trim();
  const texte = String(form.get("texte") ?? "").trim() || null;
  const debut = dateOuNull(form.get("debut"));
  const fin = dateOuNull(form.get("fin"));
  if (!titre) return { ok: false, message: "Donne un titre à l'offre." };
  if (titre.length > 60) return { ok: false, message: "Titre trop long : 60 caractères au plus." };
  if (texte && texte.length > 140) return { ok: false, message: "Texte trop long : 140 caractères au plus." };
  if (debut && fin && debut > fin) return { ok: false, message: "La fin est avant le début." };

  const { error } = await membre.supabase.from("offres").insert({ titre, texte, debut, fin, active: true });
  if (error) return { ok: false, message: `Pas enregistrée : ${error.message}` };
  updateTag(TAGS.offres);
  return { ok: true };
}

export async function activerOffre(id: string, active: boolean): Promise<Resultat> {
  const membre = await exigerMembre();
  if (!membre) return { ok: false, message: ERREUR_SUPABASE };
  const { error } = await membre.supabase.from("offres").update({ active }).eq("id", id);
  if (error) return { ok: false, message: error.message };
  updateTag(TAGS.offres);
  return { ok: true };
}

export async function supprimerOffre(id: string): Promise<Resultat> {
  const membre = await exigerMembre();
  if (!membre) return { ok: false, message: ERREUR_SUPABASE };
  const { error } = await membre.supabase.from("offres").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  updateTag(TAGS.offres);
  return { ok: true };
}

// ——— Réglages des iPad ———

export async function enregistrerReglages(_avant: Resultat | null, form: FormData): Promise<Resultat> {
  const membre = await exigerMembre();
  if (!membre) return { ok: false, message: ERREUR_SUPABASE };
  const video = String(form.get("video") ?? "").trim() || null;
  const veille = Number(form.get("veille"));
  if (video && !/^https:\/\/\S+$/.test(video)) return { ok: false, message: "L'adresse de la vidéo doit commencer par https://" };
  if (!Number.isInteger(veille) || veille < 30 || veille > 600) return { ok: false, message: "Délai de mise en veille invalide." };

  const { error } = await membre.supabase
    .from("reglages_ipad")
    .update({ son: form.get("son") === "on", video_accueil: video, veille_secondes: veille, maj_le: new Date().toISOString() })
    .eq("id", 1);
  if (error) return { ok: false, message: `Pas enregistré : ${error.message}` };
  updateTag(TAGS.reglages);
  return { ok: true };
}
