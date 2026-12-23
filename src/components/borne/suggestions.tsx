"use client";

import { useEffect, useState } from "react";

import { pointsPour } from "@/lib/vente/points";
import type { Proposition } from "@/lib/vente/suggestions";
import type { Plat } from "@/lib/zelty/lecture";

import { prix } from "./format";
import { suivre } from "./suivi";
import { PhotoPlat } from "./photo-plat";

/**
 * « Avec ça ? » : juste après un ajout, une fenêtre au milieu de l'écran
 * propose 1 à 3 produits qui vont avec, ajoutables d'un geste. Toucher à côté
 * la ferme, et elle part seule au bout de 8 secondes. « Non merci » : plus de
 * proposition de ce type pour la commande.
 */
export function AvecCa({
  proposition,
  ajouter,
  nonMerci,
  fermer,
  club = false,
}: {
  proposition: Proposition;
  ajouter: (p: Plat) => void;
  nonMerci: () => void;
  fermer: () => void;
  /** Club relié à FIMIO : on montre les points à gagner plutôt que le prix. */
  club?: boolean;
}) {
  const [ajoutes, setAjoutes] = useState<string[]>([]);

  useEffect(() => {
    suivre("avec_ca_vu", { cible: proposition.titre });
  }, [proposition.titre]);

  // Part toute seule : 8 s sans réponse, ou 1,5 s après un ajout.
  useEffect(() => {
    const t = window.setTimeout(fermer, ajoutes.length ? 1500 : 8000);
    return () => window.clearTimeout(t);
  }, [ajoutes.length, fermer]);

  return (
    <div className="borne-voile fixed inset-0 z-40 flex justify-center bg-marron-fonce/40 backdrop-blur-[2px]" onClick={fermer}>
      <section
        role="dialog"
        aria-modal="true"
        aria-label={proposition.titre}
        className="borne-monte my-auto w-[760px] shrink-0 rounded-[32px] bg-papier p-8 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-serif text-5xl">{proposition.titre}</h2>
        <ul className="mt-6 flex justify-center gap-4">
          {proposition.plats.map((p) => {
            const pris = ajoutes.includes(p.id);
            return (
              <li key={p.id} className="w-[220px]">
                <button
                  type="button"
                  disabled={pris}
                  onClick={() => {
                    suivre("avec_ca_pris", { cible: p.nom, valeur: p.prix });
                    ajouter(p);
                    setAjoutes((a) => [...a, p.id]);
                  }}
                  className="flex w-full flex-col items-center gap-3 rounded-2xl bg-creme p-3 pb-4 active:bg-sable disabled:bg-sable"
                >
                  <PhotoPlat src={p.photo} alt="" className="aspect-square w-full rounded-xl" />
                  <span className="line-clamp-2 block min-h-[2lh] font-serif text-2xl leading-tight">{p.nom}</span>
                  {/* Ce qu'on gagne d'abord ; le prix reste lisible mais discret. */}
                  <Gain plat={p} club={club} />
                  <span className="flex h-12 w-full items-center justify-center bg-marron text-lg font-medium uppercase tracking-[0.14em] text-papier">{pris ? "Ajouté ✓" : "Je prends"}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={() => {
            if (!ajoutes.length) suivre("avec_ca_refuse", { cible: proposition.titre });
            nonMerci();
          }}
          className="mt-6 h-14 rounded-none px-8 text-lg font-medium uppercase tracking-[0.14em] text-marron-doux ring-1 ring-trait active:bg-sable"
        >
          {ajoutes.length ? "C'est tout" : "Non merci"}
        </button>
      </section>
    </div>
  );
}

/** Dans le panier, avant de valider : la même idée, posée dans la liste. */
/** Les points Club à gagner (s'il y en a), puis le prix en petit. */
function Gain({ plat, club }: { plat: Plat; club: boolean }) {
  const points = club ? pointsPour(plat.prix) : 0;
  return (
    <span className="-mt-1 flex flex-col items-center gap-1">
      {points > 0 && (
        <span className="rounded-full bg-sable px-3 py-1 text-base font-semibold">
          + {points} point{points > 1 ? "s" : ""} Club
        </span>
      )}
      <span className="text-sm text-marron-doux">{prix(plat.prix)} €</span>
    </span>
  );
}

export function PetitPlus({
  proposition,
  ajouter,
  nonMerci,
  club = false,
}: {
  proposition: Proposition;
  ajouter: (p: Plat) => void;
  nonMerci: () => void;
  club?: boolean;
}) {
  useEffect(() => {
    suivre("petit_plus_vu", { cible: proposition.titre });
  }, [proposition.titre]);

  return (
    <section aria-label={proposition.titre} className="mt-2 rounded-[28px] bg-sable/60 p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-3xl">{proposition.titre}</h2>
        <button
          type="button"
          onClick={() => {
            suivre("petit_plus_refuse", { cible: proposition.titre });
            nonMerci();
          }}
          className="h-12 rounded-none px-4 text-base font-medium uppercase tracking-[0.14em] text-marron-doux active:bg-sable">
          Non merci
        </button>
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-3">
        {proposition.plats.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => {
                suivre("petit_plus_pris", { cible: p.nom, valeur: p.prix });
                ajouter(p);
              }}
              className="flex min-h-[84px] w-full items-center gap-3 rounded-2xl bg-papier p-2 pr-3 text-left active:bg-creme">
              <PhotoPlat src={p.photo} alt="" className="size-[68px] shrink-0 rounded-xl" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 block font-serif text-xl leading-tight">{p.nom}</span>
                <span className="mt-0.5 block text-base font-semibold">
                  {club && pointsPour(p.prix) > 0 ? `+ ${pointsPour(p.prix)} point${pointsPour(p.prix) > 1 ? "s" : ""} Club` : `${prix(p.prix)} €`}
                </span>
                {club && pointsPour(p.prix) > 0 && <span className="block text-sm text-marron-doux">{prix(p.prix)} €</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
