"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

import { usePanier } from "./panier-context";

/** Bandeau du haut de la borne : logo et « Recommencer ». */
export function Entete() {
  const router = useRouter();
  const { vider, nbArticles } = usePanier();

  return (
    <header className="flex h-[88px] shrink-0 items-center justify-between bg-marron px-10 text-creme">
      <Image src="/brand/site/logo-surf-creme.svg" alt="Olaía" width={98} height={60} className="h-[60px] w-auto" priority />
      <button
        type="button"
        onClick={() => {
          vider("recommencer");
          router.replace("/borne");
        }}
        className="flex h-14 items-center gap-3 rounded-none border border-creme/40 px-6 text-sm font-medium uppercase tracking-[0.14em] transition-colors duration-400 active:bg-creme active:text-marron"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 12a9 9 0 1 0 3-6.7" />
          <path d="M3 4v5h5" />
        </svg>
        {nbArticles ? "Annuler et recommencer" : "Recommencer"}
      </button>
    </header>
  );
}
