"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { usePanier } from "./panier-context";

/**
 * Bandeau du haut de la borne : logo et « Recommencer ». Avec des articles
 * dans le panier, on demande d'abord confirmation : le bouton est juste
 * au-dessus de « + Ajouter autre chose », un doigt qui glisse ne doit pas
 * effacer la commande.
 */
export function Entete() {
  const router = useRouter();
  const { vider, nbArticles } = usePanier();
  const [confirmer, setConfirmer] = useState(false);
  const recommencer = () => {
    setConfirmer(false);
    vider("recommencer");
    router.replace("/borne");
  };

  return (
    <header className="flex h-[88px] shrink-0 items-center justify-between bg-marron px-10 text-creme">
      <Image src="/brand/site/logo-surf-creme.svg" alt="Olaía" width={98} height={60} className="h-[60px] w-auto" priority />
      <button
        type="button"
        onClick={() => (nbArticles ? setConfirmer(true) : recommencer())}
        className="flex h-14 items-center gap-3 rounded-none border border-creme/40 px-6 text-sm font-medium uppercase tracking-[0.14em] transition-colors duration-400 active:bg-creme active:text-marron"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 12a9 9 0 1 0 3-6.7" />
          <path d="M3 4v5h5" />
        </svg>
        {nbArticles ? "Annuler et recommencer" : "Recommencer"}
      </button>
      {confirmer && (
        <div className="borne-voile fixed inset-0 z-50 flex justify-center bg-marron-fonce/45 text-marron backdrop-blur-[2px]" onClick={() => setConfirmer(false)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="annuler-titre" className="my-auto flex w-[520px] shrink-0 flex-col items-center gap-5 rounded-[32px] bg-papier p-10 text-center" onClick={(e) => e.stopPropagation()}>
            <h2 id="annuler-titre" className="font-serif text-5xl leading-tight">
              Annuler ta commande&nbsp;?
            </h2>
            <p className="text-xl text-marron-doux">Ton panier sera vidé.</p>
            <button type="button" onClick={() => setConfirmer(false)} className="mt-2 flex h-16 w-full items-center justify-center rounded-none bg-marron text-lg font-medium uppercase tracking-[0.14em] text-papier active:bg-marron-fonce">
              Non, je continue
            </button>
            <button type="button" onClick={recommencer} className="flex h-16 w-full items-center justify-center rounded-none border-2 border-trait text-lg font-medium uppercase tracking-[0.14em] active:bg-sable">
              Oui, tout annuler
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
