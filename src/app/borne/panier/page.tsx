import { connection } from "next/server";
import { Suspense } from "react";

import { PanierBorne } from "@/components/borne/panier-borne";
import { RetenirCatalogue } from "@/components/borne/retenir-catalogue";
import { clubConfigure } from "@/lib/fimio/club";
import { lireCarte } from "@/lib/zelty/carte";

/**
 * La carte, pour le « petit plus » du panier, même quand le client n'est pas
 * passé par l'écran Carte juste avant (page rechargée). Le catalogue Zelty est
 * gardé une minute : pas d'appel de plus en temps normal.
 */
async function Carte() {
  await connection();
  const carte = await lireCarte();
  return carte.etat === "ok" || carte.etat === "exemple" ? <RetenirCatalogue catalogue={carte.catalogue} /> : null;
}

export default function PagePanier() {
  return (
    <>
      <PanierBorne clubConfigure={clubConfigure()} />
      <Suspense fallback={null}>
        <Carte />
      </Suspense>
    </>
  );
}
