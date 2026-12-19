"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import { enregistrerFiche } from "@/app/admin/actions";
import { PhotoPlat } from "@/components/borne/photo-plat";
import { prixEuro } from "@/components/borne/format";
import { ALLERGENES, nomAllergene, type CodeAllergene } from "@/lib/back-office/allergenes";
import type { FicheProduit } from "@/lib/back-office/types";
import type { Catalogue, Plat } from "@/lib/zelty/lecture";

const VIDE: FicheProduit = { allergenes: null, misEnAvant: false };

export function ListeProduits({ catalogue, fiches: initiales }: { catalogue: Catalogue; fiches: Record<string, FicheProduit> }) {
  const [fiches, setFiches] = useState(initiales);
  const [ouvert, setOuvert] = useState<Plat | null>(null);
  const [filtre, setFiltre] = useState<"tous" | "a-renseigner">("tous");
  const [erreur, setErreur] = useState<string | null>(null);
  const [, demarrer] = useTransition();

  const fiche = (id: string) => fiches[id] ?? VIDE;
  const aRenseigner = catalogue.plats.filter((p) => !fiche(p.id).allergenes).length;

  const changer = (plat: Plat, changement: Partial<FicheProduit>) => {
    const avant = fiche(plat.id);
    setFiches((f) => ({ ...f, [plat.id]: { ...avant, ...changement } }));
    setErreur(null);
    demarrer(async () => {
      const r = await enregistrerFiche(plat.id, changement);
      if (!r.ok) {
        setFiches((f) => ({ ...f, [plat.id]: avant }));
        setErreur(`${plat.nom} : ${r.message}`);
      }
    });
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-6 flex items-center gap-2" role="group" aria-label="Filtrer">
        {(
          [
            ["tous", `Tous (${catalogue.plats.length})`],
            ["a-renseigner", `Allergènes à renseigner (${aRenseigner})`],
          ] as const
        ).map(([v, nom]) => (
          <button
            key={v}
            type="button"
            aria-pressed={filtre === v}
            onClick={() => setFiltre(v)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold ${filtre === v ? "border-marron bg-marron text-papier" : "border-trait bg-papier hover:bg-sable/60"}`}
          >
            {nom}
          </button>
        ))}
      </div>

      {erreur && (
        <p role="alert" className="mb-4 rounded-xl bg-sable px-4 py-3 text-[15px]">
          {erreur}
        </p>
      )}

      {catalogue.categories.map((c) => {
        const plats = catalogue.plats.filter((p) => p.categories.includes(c.id) && (filtre === "tous" || !fiche(p.id).allergenes));
        if (!plats.length) return null;
        return (
          <section key={c.id} className="mb-8">
            <h2 className="mb-2 text-sm font-semibold tracking-wide text-marron-doux uppercase">{c.nom}</h2>
            <ul className="divide-y divide-trait rounded-2xl border border-trait bg-papier">
              {plats.map((p) => {
                const f = fiche(p.id);
                return (
                  <li key={p.id} className="flex items-center gap-4 px-4 py-3">
                    <PhotoPlat src={p.photo} alt="" className="size-12 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{p.nom}</p>
                      <p className="text-sm text-marron-doux">{prixEuro(p.prix)}</p>
                    </div>
                    <button type="button" onClick={() => setOuvert(p)} className="w-64 shrink-0 rounded-xl px-3 py-2 text-left text-sm hover:bg-sable/60">
                      {f.allergenes === null ? (
                        <span className="inline-flex items-center gap-2 font-semibold">
                          <span aria-hidden className="size-2 rounded-full bg-statut-golden" />
                          Allergènes à renseigner
                        </span>
                      ) : f.allergenes.length ? (
                        <span className="line-clamp-2">{f.allergenes.map(nomAllergene).join(", ")}</span>
                      ) : (
                        <span className="text-marron-doux">Aucun allergène majeur</span>
                      )}
                    </button>
                    <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm font-medium">
                      <input type="checkbox" checked={f.misEnAvant} onChange={(e) => changer(p, { misEnAvant: e.target.checked })} className="size-4 accent-marron" />
                      Coup de cœur
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      {ouvert && (
        <FenetreAllergenes
          plat={ouvert}
          actuels={fiche(ouvert.id).allergenes}
          onFermer={() => setOuvert(null)}
          onEnregistrer={(a) => {
            changer(ouvert, { allergenes: a });
            setOuvert(null);
          }}
        />
      )}
    </div>
  );
}

function FenetreAllergenes({
  plat,
  actuels,
  onFermer,
  onEnregistrer,
}: {
  plat: Plat;
  actuels: CodeAllergene[] | null;
  onFermer: () => void;
  onEnregistrer: (a: CodeAllergene[] | null) => void;
}) {
  const [choisis, setChoisis] = useState<Set<CodeAllergene>>(new Set(actuels ?? []));
  const [aucun, setAucun] = useState(actuels !== null && actuels.length === 0);
  const fenetre = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    fenetre.current?.showModal();
  }, []);

  const basculer = (code: CodeAllergene) => {
    setAucun(false);
    setChoisis((s) => {
      const n = new Set(s);
      if (n.has(code)) n.delete(code);
      else n.add(code);
      return n;
    });
  };
  const pret = aucun || choisis.size > 0;

  return (
    <dialog ref={fenetre} onClose={onFermer} aria-labelledby="allergenes-titre" className="m-auto w-full max-w-xl rounded-2xl bg-papier p-0 text-marron backdrop:bg-marron-fonce/40">
      <div className="p-6">
        <h2 id="allergenes-titre" className="font-serif text-3xl">
          {plat.nom}
        </h2>
        <p className="mt-1 text-[15px] text-marron-doux">Coche les allergènes présents. Ils s&apos;affichent sur la fiche du produit, sur l&apos;iPad.</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          {ALLERGENES.map((a) => (
            <label key={a.code} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-[15px] ${choisis.has(a.code) ? "border-marron bg-sable/60" : "border-trait"}`}>
              <input type="checkbox" checked={choisis.has(a.code)} onChange={() => basculer(a.code)} className="size-4 accent-marron" />
              {a.nom}
            </label>
          ))}
        </div>
        <label className={`mt-3 flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-[15px] ${aucun ? "border-marron bg-sable/60" : "border-trait"}`}>
          <input
            type="checkbox"
            checked={aucun}
            onChange={(e) => {
              setAucun(e.target.checked);
              if (e.target.checked) setChoisis(new Set());
            }}
            className="size-4 accent-marron"
          />
          Aucun des 14 allergènes
        </label>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-trait px-6 py-4">
        {actuels !== null ? (
          <button type="button" onClick={() => onEnregistrer(null)} className="text-sm font-medium text-marron-doux underline underline-offset-4">
            Remettre « à renseigner »
          </button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <button type="button" onClick={() => fenetre.current?.close()} className="h-11 rounded-full border border-trait px-5 font-semibold">
            Annuler
          </button>
          <button
            type="button"
            disabled={!pret}
            onClick={() => onEnregistrer(aucun ? [] : ALLERGENES.map((a) => a.code).filter((c) => choisis.has(c)))}
            className="h-11 rounded-full bg-marron px-5 font-semibold text-papier disabled:bg-marron/40"
          >
            Enregistrer
          </button>
        </div>
      </div>
    </dialog>
  );
}
