import { connection } from "next/server";
import { Suspense } from "react";

import { Bloc, Chargement, SupabaseAbsent, TitrePage } from "@/components/admin/elements";
import { FormulaireReglages } from "@/components/admin/reglages";
import { versReglages } from "@/lib/back-office/lecture";
import { exigerMembre } from "@/lib/back-office/session";

export default function PageReglages() {
  return (
    <>
      <TitrePage titre="Réglages des iPad" sousTitre="Communs à tous les iPad. Ils s'appliquent à la prochaine ouverture de l'accueil." />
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
  const { data, error } = await membre.supabase.from("reglages_ipad").select("son, video_accueil, veille_secondes").eq("id", 1).maybeSingle();
  if (error) return <Bloc className="max-w-2xl">Supabase ne répond pas : {error.message}</Bloc>;
  return <FormulaireReglages reglages={versReglages(data)} />;
}
