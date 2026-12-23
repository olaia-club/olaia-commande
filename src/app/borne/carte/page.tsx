import { connection } from "next/server";
import { Suspense } from "react";

import { CarteBorne } from "@/components/borne/carte-borne";
import { Entete } from "@/components/borne/entete";
import { EtatCarteIndisponible } from "@/components/borne/etat-carte";
import { lireFiches, sansBloquer } from "@/lib/back-office/lecture";
import { clubConfigure } from "@/lib/fimio/club";
import { lireCarte } from "@/lib/zelty/carte";

/** Lue à chaque visite (le catalogue Zelty, lui, est gardé une minute). */
async function Carte() {
  await connection();
  const [carte, fiches] = await Promise.all([lireCarte(), sansBloquer(lireFiches, {})]);
  if (carte.etat === "ok" || carte.etat === "exemple") return <CarteBorne catalogue={carte.catalogue} exemple={carte.etat === "exemple"} fiches={fiches} club={clubConfigure()} />;
  return <EtatCarteIndisponible etat={carte} />;
}

export default function PageCarte() {
  return (
    <>
      <Entete />
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center">
            <p className="font-serif text-3xl text-marron-doux italic">La carte arrive…</p>
          </div>
        }
      >
        <Carte />
      </Suspense>
    </>
  );
}
