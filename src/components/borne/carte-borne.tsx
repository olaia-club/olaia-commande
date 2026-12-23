"use client";

import Image from "next/image";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  monteeEnGamme,
  suggestionsApresAjout,
  type Proposition,
} from "@/lib/vente/suggestions";

import type { FicheProduit as Fiche } from "@/lib/back-office/types";
import type { Catalogue, Plat } from "@/lib/zelty/lecture";

import { FicheProduit } from "./fiche-produit";
import { articles, prix, prixEuro } from "./format";
import { prixUnitaire, usePanier } from "./panier-context";
import { PhotoPlat } from "./photo-plat";
import { AvecCa } from "./suggestions";

/** La carte de la borne : catégories, plats et commande en cours. */
/** Pictos du site Olaía, choisis d'après le nom de la catégorie (la carte viendra de Zelty). */
function pictoCategorie(nom: string): string | null {
  const n = nom.toLowerCase();
  if (/glac|iced|frapp/.test(n)) return "/brand/site/picto-iced-creme.svg";
  if (/caf|coffee|boisson chaude|th[ée]/.test(n))
    return "/brand/site/picto-cup-creme.svg";
  if (/jus|smoothie|limonade|soft/.test(n))
    return "/brand/site/picto-jus-creme.svg";
  if (/manger|bowl|bagel|sal[ée]|toast|brunch/.test(n))
    return "/brand/site/picto-bowl-creme.svg";
  if (/douceur|sucr|g[âa]teau|dessert|p[âa]tisserie/.test(n))
    return "/brand/site/picto-o-creme.svg";
  return null;
}

export function CarteBorne({
  catalogue,
  exemple = false,
  fiches = {},
  club = false,
}: {
  catalogue: Catalogue;
  exemple?: boolean;
  fiches?: Record<string, Fiche>;
  /** Club relié à FIMIO. */
  club?: boolean;
}) {
  const { categories, plats, options } = catalogue;
  const panier = usePanier();
  const [ouvert, setOuvert] = useState<{
    plat: Plat;
    categorie: string;
  } | null>(null);
  const [active, setActive] = useState<string | null>(
    categories[0]?.id ?? null,
  );
  const [avecCa, setAvecCa] = useState<Proposition | null>(null);
  const fermerAvecCa = useCallback(() => setAvecCa(null), []);
  const zone = useRef<HTMLDivElement>(null);

  // Le panier garde la carte, pour la dernière suggestion avant de valider.
  const { retenirCatalogue } = panier;
  useEffect(() => retenirCatalogue(catalogue), [catalogue, retenirCatalogue]);
  const sections = useRef(new Map<string, HTMLElement>());

  // La catégorie surlignée suit le défilement (la dernière quand on est tout en bas).
  useEffect(() => {
    const racine = zone.current;
    if (!racine) return;
    const suivre = () => {
      if (racine.scrollTop + racine.clientHeight >= racine.scrollHeight - 8) {
        setActive(categories.at(-1)?.id ?? null);
        return;
      }
      const haut = racine.getBoundingClientRect().top + 120;
      let courante = categories[0]?.id ?? null;
      for (const c of categories) {
        const el = sections.current.get(c.id);
        if (el && el.getBoundingClientRect().top <= haut) courante = c.id;
      }
      setActive(courante);
    };
    racine.addEventListener("scroll", suivre, { passive: true });
    return () => racine.removeEventListener("scroll", suivre);
  }, [categories]);

  const groupesDe = (p: Plat) =>
    p.options.map((id) => options[id]).filter(Boolean);

  /** Après un ajout depuis la carte : « Avec ça ? », si quelque chose va avec. */
  const proposer = (p: Plat) => {
    const ids = [...new Set([...panier.lignes.map((l) => l.platId), p.id])];
    setAvecCa(suggestionsApresAjout(catalogue, p, ids, panier.refuses));
  };

  const ajouterDirect = (p: Plat, categorie: string) => {
    if (groupesDe(p).some((g) => g.min > 0)) {
      setOuvert({ plat: p, categorie });
      return;
    }
    panier.ajouter(
      { platId: p.id, nom: p.nom, photo: p.photo, prixBase: p.prix, choix: [] },
      1,
    );
    proposer(p);
  };

  return (
    <div className="flex min-h-0 flex-1">
      <div className="flex min-w-0 flex-1 bg-marron text-creme">
        {/* Catégories */}
        <nav
          className="flex w-[196px] shrink-0 flex-col gap-2 overflow-y-auto px-4 py-6 min-[1150px]:w-[220px] min-[1150px]:px-5"
          aria-label="Catégories"
        >
          <p className="flex items-center gap-3 px-1 pb-4 text-xs font-medium tracking-[0.14em] text-accent uppercase">
            <span aria-hidden className="h-px w-6 bg-accent" />
            Au comptoir
          </p>
          {exemple && (
            <p className="mb-3 rounded-2xl bg-creme/10 px-3 py-2 text-xs leading-snug font-medium text-accent">
              Carte d&apos;exemple : produits et prix pas encore lus dans Zelty.
            </p>
          )}
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setActive(c.id);
                sections.current
                  .get(c.id)
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={`min-h-[56px] rounded-[28px] border px-5 py-3 text-left font-serif text-xl leading-tight min-[1150px]:text-2xl transition-colors duration-400 ${
                active === c.id
                  ? "border-creme bg-creme text-marron"
                  : "border-creme/30 active:bg-creme/10"
              }`}
            >
              {c.nom}
            </button>
          ))}
        </nav>

        {/* Plats */}
        <div
          ref={zone}
          className="min-w-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-10 min-[1150px]:px-8"
        >
          {categories.map((c) => (
            <section
              key={c.id}
              data-categorie={c.id}
              ref={(el) => {
                if (el) sections.current.set(c.id, el);
                else sections.current.delete(c.id);
              }}
              className="pt-8 first:pt-7"
            >
              {pictoCategorie(c.nom) && (
                <Image
                  src={pictoCategorie(c.nom)!}
                  alt=""
                  width={44}
                  height={37}
                  className="mb-3 h-9 w-auto"
                />
              )}
              <h2 className="font-serif text-5xl font-light">{c.nom}</h2>
              <ul className="mt-5 grid grid-cols-3 gap-4 min-[1150px]:gap-5">
                {plats
                  .filter((p) => p.categories.includes(c.id))
                  // Les produits mis en avant dans le back-office passent en tête de leur catégorie.
                  .sort(
                    (a, b) =>
                      Number(!!fiches[b.id]?.misEnAvant) -
                      Number(!!fiches[a.id]?.misEnAvant),
                  )
                  .map((p) => (
                    <li
                      key={p.id}
                      className="relative overflow-hidden rounded-2xl bg-creme text-marron shadow-[0_18px_40px_-26px_rgba(0,0,0,0.55)]"
                    >
                      <button
                        type="button"
                        onClick={() => setOuvert({ plat: p, categorie: c.nom })}
                        className="block w-full pb-4 text-left transition-transform duration-300 ease-(--ease-olaia) active:scale-[0.98]"
                      >
                        <span className="relative block">
                          <PhotoPlat
                            src={p.photo}
                            alt={p.nom}
                            className="aspect-[4/3] w-full"
                          />
                          {fiches[p.id]?.misEnAvant && (
                            <span className="absolute top-3 left-3 rounded-full bg-creme px-3 py-1.5 text-xs font-semibold tracking-[0.1em] uppercase">
                              Coup de cœur
                            </span>
                          )}
                        </span>
                        <span className="mt-3 block px-4 font-serif text-2xl leading-tight">
                          {p.nom}
                        </span>
                        <span className="mt-1 block px-4 text-base font-medium text-marron-doux">
                          {prix(p.prix)}
                        </span>
                      </button>
                      {/* Calque à la taille de la photo : le « + » reste dans son coin, quel que soit le nom. */}
                      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/3]">
                        <button
                          type="button"
                          aria-label={`Ajouter ${p.nom}`}
                          onClick={() => ajouterDirect(p, c.nom)}
                          className="pointer-events-auto absolute right-2.5 bottom-2.5 flex size-12 items-center justify-center rounded-full bg-marron text-2xl text-papier shadow-lg ring-4 ring-creme/70 transition-transform duration-300 ease-(--ease-olaia) active:scale-90"
                        >
                          +
                        </button>
                      </div>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      {/* Commande en cours */}
      <aside className="flex w-[272px] shrink-0 flex-col bg-creme px-5 py-6 min-[1150px]:w-[300px] min-[1150px]:px-6">
        <h2 className="font-serif text-4xl">Ta commande</h2>
        <p className="mt-1 text-sm font-semibold tracking-wide text-marron-doux">
          <span
            key={panier.nbArticles}
            className={panier.nbArticles ? "borne-pop" : undefined}
          >
            {panier.nbArticles
              ? articles(panier.nbArticles)
              : "Vide pour l'instant"}
          </span>
        </p>
        <ul
          className={`mt-4 min-h-0 flex-1 divide-y divide-trait overflow-y-auto overscroll-contain ${panier.nbArticles ? "" : "hidden"}`}
        >
          {panier.lignes.map((l) => (
            <li key={l.cle} className="borne-arrive py-3">
              <div className="flex items-center gap-3">
                <PhotoPlat
                  src={l.photo}
                  alt=""
                  className="size-14 shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-serif text-xl leading-tight">
                    {l.nom}
                  </p>
                  {l.choix.length > 0 && (
                    <p className="truncate text-sm text-marron-doux">
                      {l.choix.map((c) => c.nom).join(" · ")}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <div className="flex h-[52px] items-center rounded-none border-2 border-trait p-0.5">
                  <button
                    type="button"
                    aria-label={
                      l.quantite === 1
                        ? `Retirer ${l.nom}`
                        : `Un ${l.nom} de moins`
                    }
                    onClick={() =>
                      panier.changerQuantite(l.cle, l.quantite - 1)
                    }
                    className="flex size-11 items-center justify-center rounded-full text-xl active:bg-sable"
                  >
                    {l.quantite === 1 ? (
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                      </svg>
                    ) : (
                      "−"
                    )}
                  </button>
                  <span className="w-8 text-center text-lg font-semibold">
                    <span key={l.quantite} className="borne-pop">
                      {l.quantite}
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Un ${l.nom} de plus`}
                    disabled={l.quantite >= 20}
                    onClick={() =>
                      panier.changerQuantite(l.cle, l.quantite + 1)
                    }
                    className="flex size-11 items-center justify-center rounded-full text-xl active:bg-sable disabled:opacity-35"
                  >
                    +
                  </button>
                </div>
                <span className="text-base font-semibold">
                  {prix(prixUnitaire(l) * l.quantite)}
                </span>
              </div>
            </li>
          ))}
        </ul>
        {!panier.nbArticles && (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center">
            <Image
              src="/brand/site/board-cups-chocolat.svg"
              alt=""
              width={200}
              height={60}
              className="w-[200px]"
            />
            <p className="font-serif text-xl text-marron-doux italic">
              Choisis ton premier café.
            </p>
          </div>
        )}
        <div className="mt-4 border-t border-trait pt-4">
          <div className="flex items-baseline justify-between">
            <span className="text-base font-semibold">Total</span>
            <span
              key={panier.total}
              className="borne-pop origin-right font-serif text-5xl"
            >
              {prixEuro(panier.total)}
            </span>
          </div>
          {panier.nbArticles ? (
            <Link
              href="/borne/panier"
              className="mt-4 flex h-[72px] items-center justify-center rounded-none bg-marron px-3 text-center text-base font-medium whitespace-nowrap uppercase tracking-[0.1em] min-[1150px]:text-lg min-[1150px]:tracking-[0.14em] text-papier active:bg-marron-fonce"
            >
              Valider ma commande
            </Link>
          ) : (
            <p className="mt-4 flex h-[72px] items-center justify-center rounded-none bg-marron/15 px-3 text-center text-base font-medium whitespace-nowrap uppercase tracking-[0.1em] min-[1150px]:text-lg min-[1150px]:tracking-[0.14em] text-marron-doux">
              Choisis un produit
            </p>
          )}
        </div>
      </aside>

      {ouvert && (
        <FicheProduit
          key={ouvert.plat.id}
          plat={ouvert.plat}
          categorie={ouvert.categorie}
          allergenes={fiches[ouvert.plat.id]?.allergenes ?? null}
          groupes={groupesDe(ouvert.plat)}
          montee={monteeEnGamme(catalogue, ouvert.plat)}
          onMontee={() => {
            const m = monteeEnGamme(catalogue, ouvert.plat);
            if (m) setOuvert({ plat: m.plat, categorie: ouvert.categorie });
          }}
          onFermer={() => setOuvert(null)}
          onAjouter={(choix, quantite) => {
            panier.ajouter(
              {
                platId: ouvert.plat.id,
                nom: ouvert.plat.nom,
                photo: ouvert.plat.photo,
                prixBase: ouvert.plat.prix,
                choix,
              },
              quantite,
            );
            proposer(ouvert.plat);
            setOuvert(null);
          }}
        />
      )}

      {avecCa && !ouvert && (
        <AvecCa
          key={avecCa.plats.map((p) => p.id).join()}
          proposition={avecCa}
          // Un produit suggéré s'ajoute tel quel, sans relancer de suggestion.
          ajouter={(p) =>
            panier.ajouter(
              {
                platId: p.id,
                nom: p.nom,
                photo: p.photo,
                prixBase: p.prix,
                choix: [],
              },
              1,
            )
          }
          nonMerci={() => {
            panier.refuser(avecCa.type);
            setAvecCa(null);
          }}
          fermer={fermerAvecCa}
          club={club}
        />
      )}
    </div>
  );
}
