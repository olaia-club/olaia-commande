"use client";

import { useEffect, useState } from "react";

import type { Proposition } from "@/lib/vente/suggestions";
import type { Plat } from "@/lib/zelty/lecture";

import { prix } from "./format";
import { PhotoPlat } from "./photo-plat";

/**
 * « Avec ça ? » : juste après un ajout, une bande en bas de l'écran propose
 * 1 à 3 produits qui vont avec, ajoutables d'un geste. Elle ne bloque rien :
 * le client peut continuer à toucher la carte, et elle part seule au bout de
 * 8 secondes. « Non merci » : plus de proposition de ce type pour la commande.
 */
export function AvecCa({
  proposition,
  ajouter,
  nonMerci,
  fermer,
}: {
  proposition: Proposition;
  ajouter: (p: Plat) => void;
  nonMerci: () => void;
  fermer: () => void;
}) {
  const [ajoutes, setAjoutes] = useState<string[]>([]);

  // Part toute seule : 8 s sans réponse, ou 1,5 s après un ajout.
  useEffect(() => {
    const t = window.setTimeout(fermer, ajoutes.length ? 1500 : 8000);
    return () => window.clearTimeout(t);
  }, [ajoutes.length, fermer]);

  return (
    // Au-dessus de la carte, sans couvrir « Ta commande » ni « Valider ma commande ».
    <div className="pointer-events-none fixed bottom-0 left-0 right-[300px] z-30 px-5 pb-5">
      <section
        aria-label={proposition.titre}
        className="borne-monte pointer-events-auto rounded-[28px] bg-papier p-4 pt-3 pl-6 shadow-[0_18px_50px_-12px_rgb(63_23_7/0.45)] ring-1 ring-trait"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-3xl">{proposition.titre}</h2>
          <button type="button" onClick={nonMerci} className="h-12 shrink-0 rounded-none px-5 text-lg font-medium uppercase tracking-[0.14em] text-marron-doux active:bg-sable">
            {ajoutes.length ? "C'est tout" : "Non merci"}
          </button>
        </div>
        <ul className="mt-2 flex gap-3">
          {proposition.plats.map((p) => {
            const pris = ajoutes.includes(p.id);
            return (
              <li key={p.id} className="min-w-0 flex-1">
                <button
                  type="button"
                  disabled={pris}
                  onClick={() => {
                    ajouter(p);
                    setAjoutes((a) => [...a, p.id]);
                  }}
                  className="flex h-[88px] w-full items-center gap-3 rounded-2xl bg-creme p-2 pr-3 text-left active:bg-sable disabled:bg-sable"
                >
                  <PhotoPlat src={p.photo} alt="" className="size-[72px] shrink-0 rounded-xl" />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 block font-serif text-xl leading-tight">{p.nom}</span>
                    <span className="mt-0.5 block text-base font-semibold">{pris ? "Ajouté ✓" : `+ ${prix(p.prix)} €`}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

/** Dans le panier, avant de valider : la même idée, posée dans la liste. */
export function PetitPlus({ proposition, ajouter, nonMerci }: { proposition: Proposition; ajouter: (p: Plat) => void; nonMerci: () => void }) {
  return (
    <section aria-label={proposition.titre} className="mt-2 rounded-[28px] bg-sable/60 p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-3xl">{proposition.titre}</h2>
        <button type="button" onClick={nonMerci} className="h-12 rounded-none px-4 text-base font-medium uppercase tracking-[0.14em] text-marron-doux active:bg-sable">
          Non merci
        </button>
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-3">
        {proposition.plats.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => ajouter(p)} className="flex h-[84px] w-full items-center gap-3 rounded-2xl bg-papier p-2 pr-3 text-left active:bg-creme">
              <PhotoPlat src={p.photo} alt="" className="size-[68px] shrink-0 rounded-xl" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 block font-serif text-xl leading-tight">{p.nom}</span>
                <span className="mt-0.5 block text-base font-semibold">+ {prix(p.prix)} €</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
