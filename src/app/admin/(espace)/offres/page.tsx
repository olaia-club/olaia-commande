import { connection } from "next/server";
import { Suspense } from "react";

import { Bloc, Chargement, SupabaseAbsent, TitrePage } from "@/components/admin/elements";
import { GestionOffres } from "@/components/admin/offres";
import { versOffre } from "@/lib/back-office/lecture";
import { exigerMembre } from "@/lib/back-office/session";

export default function PageOffres() {
  return (
    <>
      <TitrePage
        titre="Offres du moment"
        sousTitre="Un message sur l'accueil de l'iPad, pendant les dates choisies. Il annonce l'offre ; la remise elle-même se règle dans Zelty, pour que la caisse la compte."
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
  const { data, error } = await membre.supabase.from("offres").select("id, titre, texte, debut, fin, active").order("cree_le", { ascending: false });
  if (error) return <Bloc className="max-w-2xl">Supabase ne répond pas : {error.message}</Bloc>;
  return <GestionOffres offres={(data ?? []).map(versOffre)} />;
}
