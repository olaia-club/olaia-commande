import { connection } from "next/server";
import { Suspense } from "react";

import { Bloc, Chargement, SupabaseAbsent, TitrePage } from "@/components/admin/elements";
import { ListeProduits } from "@/components/admin/liste-produits";
import { versFiche } from "@/lib/back-office/lecture";
import { exigerMembre } from "@/lib/back-office/session";
import type { FicheProduit } from "@/lib/back-office/types";
import { lireCarte } from "@/lib/zelty/carte";

export default function PageProduits() {
  return (
    <>
      <TitrePage
        titre="Produits"
        sousTitre="Les produits, les prix et les ruptures viennent de Zelty et se changent dans Zelty. Ici, tu ajoutes ce que Zelty ne gère pas : les allergènes et les coups de cœur."
      />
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

  const [carte, { data, error }] = await Promise.all([lireCarte(), membre.supabase.from("fiches_produit").select("plat_id, allergenes, mis_en_avant")]);
  if (carte.etat === "vide" || carte.etat === "erreur")
    return <Bloc className="max-w-2xl">{carte.etat === "vide" ? "Zelty renvoie une carte vide." : `Zelty ne répond pas : ${carte.message}`}</Bloc>;
  if (error) return <Bloc className="max-w-2xl">Supabase ne répond pas : {error.message}</Bloc>;

  const fiches: Record<string, FicheProduit> = Object.fromEntries((data ?? []).map((l) => [l.plat_id as string, versFiche(l)]));
  return (
    <>
      {carte.etat === "exemple" && (
        <p className="mb-6 max-w-3xl rounded-xl bg-sable px-4 py-3 text-[15px] leading-relaxed">
          <strong>Carte d&apos;exemple.</strong> Zelty n&apos;est pas encore relié : ce que tu saisis ici sert à tester. Une fois la vraie carte arrivée, il faudra le refaire sur les produits Zelty.
        </p>
      )}
      <ListeProduits catalogue={carte.catalogue} fiches={fiches} />
    </>
  );
}
