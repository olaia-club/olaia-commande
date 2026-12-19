import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { Bloc, Chargement, SupabaseAbsent, TitrePage } from "@/components/admin/elements";
import { versFiche, versOffre } from "@/lib/back-office/lecture";
import { exigerMembre } from "@/lib/back-office/session";
import { jourParis, offreDuJour } from "@/lib/back-office/types";
import { clubConfigure } from "@/lib/fimio/club";
import { lireCarte } from "@/lib/zelty/carte";

export default function AccueilAdmin() {
  return (
    <>
      <TitrePage titre="Bonjour" sousTitre="Ce qui demande ton attention, et l'état des branchements de l'appli iPad." />
      <Suspense fallback={<Chargement />}>
        <Contenu />
      </Suspense>
    </>
  );
}

async function Contenu() {
  await connection();
  const membre = await exigerMembre();
  if (!membre) return <SupabaseAbsent />;

  const [carte, fiches, offres] = await Promise.all([
    lireCarte(),
    membre.supabase.from("fiches_produit").select("plat_id, allergenes, mis_en_avant"),
    membre.supabase.from("offres").select("id, titre, texte, debut, fin, active"),
  ]);
  const plats = carte.etat === "ok" || carte.etat === "exemple" ? carte.catalogue.plats : [];
  const parPlat = new Map((fiches.data ?? []).map((l) => [l.plat_id as string, versFiche(l)]));
  const sansAllergenes = plats.filter((p) => !parPlat.get(p.id)?.allergenes).length;
  const enAvant = plats.filter((p) => parPlat.get(p.id)?.misEnAvant).length;
  const offreDuMoment = (offres.data ?? []).map(versOffre).find((o) => offreDuJour(o, jourParis()));

  const branchements = [
    {
      nom: "Carte (Zelty)",
      etat: carte.etat === "ok" ? "Reliée" : carte.etat === "exemple" ? "Carte d'exemple : clé Zelty à ajouter" : carte.etat === "vide" ? "Zelty renvoie une carte vide" : "Zelty ne répond pas",
      ok: carte.etat === "ok",
    },
    { nom: "Club (FIMIO)", etat: clubConfigure() ? "Relié" : "Clé FIMIO à ajouter", ok: clubConfigure() },
    { nom: "Envoi à la caisse et paiement", etat: "Pas encore branchés", ok: false },
  ];

  return (
    <div className="grid max-w-4xl gap-5 sm:grid-cols-2">
      <Bloc>
        <p className="text-sm font-semibold text-marron-doux">Allergènes</p>
        <p className="mt-2 text-2xl font-semibold">{sansAllergenes ? `${sansAllergenes} produit${sansAllergenes > 1 ? "s" : ""} à renseigner` : "Tous renseignés"}</p>
        <Link href="/admin/produits" className="mt-4 inline-block text-[15px] font-semibold underline underline-offset-4">
          Ouvrir les produits
        </Link>
      </Bloc>
      <Bloc>
        <p className="text-sm font-semibold text-marron-doux">Sur l&apos;accueil de l&apos;iPad aujourd&apos;hui</p>
        <p className="mt-2 text-2xl font-semibold">{offreDuMoment ? offreDuMoment.titre : "Aucune offre"}</p>
        <p className="mt-1 text-[15px] text-marron-doux">
          {enAvant ? `${enAvant} coup${enAvant > 1 ? "s" : ""} de cœur sur la carte` : "Aucun coup de cœur sur la carte"}
        </p>
        <Link href="/admin/offres" className="mt-4 inline-block text-[15px] font-semibold underline underline-offset-4">
          Gérer les offres
        </Link>
      </Bloc>
      <Bloc className="sm:col-span-2">
        <p className="text-sm font-semibold text-marron-doux">Branchements</p>
        <ul className="mt-3 divide-y divide-trait">
          {branchements.map((b) => (
            <li key={b.nom} className="flex items-center justify-between gap-4 py-3 text-[15px]">
              <span className="font-medium">{b.nom}</span>
              <span className="flex items-center gap-2 text-marron-doux">
                <span aria-hidden className={`size-2 rounded-full ${b.ok ? "bg-[#3f7a3a]" : "bg-statut-golden"}`} />
                {b.etat}
              </span>
            </li>
          ))}
        </ul>
      </Bloc>
      <p className="text-sm text-marron-doux sm:col-span-2">Connecté : {membre.email}</p>
    </div>
  );
}
