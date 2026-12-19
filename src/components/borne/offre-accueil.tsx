"use client";

import { useEffect, useState } from "react";

import { jourParis, offreDuJour, type Offre } from "@/lib/back-office/types";

/** L'offre du moment sur l'accueil, choisie au jour près (heure de Paris) sur l'iPad lui-même. */
export function OffreAccueil({ offres }: { offres: Offre[] }) {
  const [jour, setJour] = useState<string | null>(null);
  useEffect(() => {
    const maj = () => setJour(jourParis());
    maj();
    const minuteur = window.setInterval(maj, 60_000);
    return () => window.clearInterval(minuteur);
  }, []);

  const offre = jour ? offres.find((o) => offreDuJour(o, jour)) : undefined;
  if (!offre) return null;

  return (
    <div className="max-w-[640px] rounded-[28px] bg-papier/95 px-8 py-6 text-marron shadow-xl">
      <p className="text-sm font-semibold tracking-wide text-marron-doux uppercase">Offre du moment</p>
      <p className="mt-1 font-serif text-4xl leading-tight">{offre.titre}</p>
      {offre.texte && <p className="mt-2 text-xl leading-snug text-marron-doux">{offre.texte}</p>}
    </div>
  );
}
