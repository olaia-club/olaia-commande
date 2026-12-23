"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";

import { sonAjout, sonCommande } from "@/lib/sons";
import type { MembreClub } from "@/lib/fimio/lecture";
import type { TypeProduit } from "@/lib/vente/suggestions";
import type { Catalogue } from "@/lib/zelty/lecture";

import { somme } from "./format";
import { nouvelleVisite, suivre } from "./suivi";

export type ChoixPanier = { groupeId: string; choixId: string; nom: string; supplement: number };

export type LignePanier = {
  /** Plat + choix : deux lignes identiques sont fusionnées. */
  cle: string;
  platId: string;
  nom: string;
  photo: string | null;
  prixBase: number;
  choix: ChoixPanier[];
  quantite: number;
};

export type ModeCommande = "sur-place" | "a-emporter";

/** Ce que l'écran de fin affiche, figé au moment où la commande part. */
export type FinCommande = {
  mode: ModeCommande;
  total: number;
  nbArticles: number;
  membre: MembreClub | null;
  /** Numéro donné par Zelty ; null tant que l'envoi à Zelty n'est pas branché. */
  numero: string | null;
  /** Aperçu de l'écran : la commande n'est ni envoyée ni encaissée. */
  apercu: boolean;
};

/** Le membre du Club retrouvé dans FIMIO pour cette commande, s'il y en a un. */
type Etat = {
  lignes: LignePanier[];
  membre: MembreClub | null;
  fin: FinCommande | null;
  /** Suggestions refusées (« Non merci ») : plus proposées pendant cette commande. */
  refuses: TypeProduit[];
  /** Faux jusqu'à la relecture du panier gardé dans l'onglet. */
  pret?: boolean;
};

type Action =
  | { type: "ajouter"; ligne: Omit<LignePanier, "cle" | "quantite">; quantite: number }
  | { type: "quantite"; cle: string; quantite: number }
  | { type: "membre"; membre: MembreClub | null }
  | { type: "terminer"; fin: FinCommande }
  | { type: "refuser"; produit: TypeProduit }
  | { type: "vider" }
  | { type: "restaurer"; etat: Etat | null };

export const cleLigne = (platId: string, choix: ChoixPanier[]) =>
  [platId, ...choix.map((c) => `${c.groupeId}:${c.choixId}`).sort()].join("|");

export const prixUnitaire = (l: Pick<LignePanier, "prixBase" | "choix">) => somme([l.prixBase, ...l.choix.map((c) => c.supplement)]);

function reducteur(etat: Etat, action: Action): Etat {
  switch (action.type) {
    case "ajouter": {
      const cle = cleLigne(action.ligne.platId, action.ligne.choix);
      const existe = etat.lignes.find((l) => l.cle === cle);
      if (existe) {
        return { ...etat, lignes: etat.lignes.map((l) => (l.cle === cle ? { ...l, quantite: Math.min(20, l.quantite + action.quantite) } : l)) };
      }
      return { ...etat, lignes: [...etat.lignes, { ...action.ligne, cle, quantite: action.quantite }] };
    }
    case "quantite":
      return {
        ...etat,
        lignes:
          action.quantite <= 0
            ? etat.lignes.filter((l) => l.cle !== action.cle)
            : etat.lignes.map((l) => (l.cle === action.cle ? { ...l, quantite: Math.min(20, action.quantite) } : l)),
      };
    case "membre":
      return { ...etat, membre: action.membre };
    case "vider":
      // Client suivant : ni panier ni carte du Club.
      return { lignes: [], membre: null, fin: null, refuses: [], pret: true };
    case "terminer":
      // Le panier est vidé tout de suite : l'écran de fin garde seulement le résumé.
      return { lignes: [], membre: null, fin: action.fin, refuses: [], pret: true };
    case "refuser":
      return etat.refuses.includes(action.produit) ? etat : { ...etat, refuses: [...etat.refuses, action.produit] };
    case "restaurer":
      return { ...(action.etat ?? etat), pret: true };
  }
}

/**
 * Le panier est aussi gardé dans l'onglet (sessionStorage) : si l'iPad
 * recharge la page (mise à jour de l'appli, réseau qui coupe), le client
 * retrouve sa commande au lieu d'un panier vide. « Recommencer », la mise en
 * veille et la fin de commande le vident comme avant.
 */
const CLE_STOCKAGE = "olaia-borne-panier";

function lireStockage(): Etat | null {
  try {
    const brut = window.sessionStorage.getItem(CLE_STOCKAGE);
    if (!brut) return null;
    const e = JSON.parse(brut) as Partial<Etat>;
    if (!Array.isArray(e.lignes)) return null;
    return { lignes: e.lignes, membre: e.membre ?? null, fin: e.fin ?? null, refuses: Array.isArray(e.refuses) ? e.refuses : [] };
  } catch {
    return null;
  }
}

function ecrireStockage(etat: Etat) {
  try {
    if (!etat.lignes.length && !etat.membre && !etat.fin) window.sessionStorage.removeItem(CLE_STOCKAGE);
    else window.sessionStorage.setItem(CLE_STOCKAGE, JSON.stringify({ ...etat, pret: undefined }));
  } catch {
    // Stockage indisponible (navigation privée) : le panier reste en mémoire.
  }
}

type Panier = {
  /** Faux jusqu'à la relecture du panier gardé dans l'onglet (premier affichage). */
  pret: boolean;
  lignes: LignePanier[];
  nbArticles: number;
  total: number;
  ajouter: (ligne: Omit<LignePanier, "cle" | "quantite">, quantite: number) => void;
  changerQuantite: (cle: string, quantite: number) => void;
  membre: MembreClub | null;
  choisirMembre: (membre: MembreClub | null) => void;
  fin: FinCommande | null;
  refuses: ReadonlySet<TypeProduit>;
  refuser: (produit: TypeProduit) => void;
  /** La carte vue sur l'écran Carte, pour les suggestions du panier. */
  catalogue: Catalogue | null;
  retenirCatalogue: (c: Catalogue) => void;
  terminer: (fin: Omit<FinCommande, "total" | "nbArticles" | "membre">) => void;
  /** raison : « inactivite » ou « recommencer », pour les statistiques d'abandon. */
  vider: (raison?: "inactivite" | "recommencer") => void;
};

const PanierContexte = createContext<Panier | null>(null);

export function PanierProvider({ children }: { children: ReactNode }) {
  const [etat, envoyer] = useReducer(reducteur, { lignes: [], membre: null, fin: null, refuses: [] });
  const [catalogue, retenirCatalogue] = useState<Catalogue | null>(null);
  const pret = etat.pret === true;

  useEffect(() => envoyer({ type: "restaurer", etat: lireStockage() }), []);

  useEffect(() => {
    if (pret) ecrireStockage(etat);
  }, [etat, pret]);

  const valeur = useMemo<Panier>(
    () => ({
      pret,
      lignes: etat.lignes,
      nbArticles: etat.lignes.reduce((n, l) => n + l.quantite, 0),
      total: somme(etat.lignes.map((l) => prixUnitaire(l) * l.quantite)),
      ajouter: (ligne, quantite) => {
        sonAjout();
        suivre("ajout", { cible: ligne.nom, valeur: prixUnitaire({ prixBase: ligne.prixBase, choix: ligne.choix }) * quantite });
        envoyer({ type: "ajouter", ligne, quantite });
      },
      changerQuantite: (cle, quantite) => {
        const l = etat.lignes.find((x) => x.cle === cle);
        if (l && quantite < l.quantite) suivre("retrait", { cible: l.nom, valeur: prixUnitaire(l) * (l.quantite - Math.max(0, quantite)) });
        envoyer({ type: "quantite", cle, quantite });
      },
      membre: etat.membre,
      choisirMembre: (membre) => envoyer({ type: "membre", membre }),
      fin: etat.fin,
      refuses: new Set(etat.refuses),
      refuser: (produit) => envoyer({ type: "refuser", produit }),
      catalogue,
      retenirCatalogue,
      terminer: (fin) => {
        const nbArticles = etat.lignes.reduce((n, l) => n + l.quantite, 0);
        const total = somme(etat.lignes.map((l) => prixUnitaire(l) * l.quantite));
        sonCommande();
        suivre("commande", { cible: fin.mode, valeur: total });
        envoyer({ type: "terminer", fin: { ...fin, total, nbArticles, membre: etat.membre } });
      },
      vider: (raison) => {
        if (etat.lignes.length) suivre("abandon", { cible: raison ?? null, valeur: somme(etat.lignes.map((l) => prixUnitaire(l) * l.quantite)) });
        envoyer({ type: "vider" });
        nouvelleVisite();
      },
    }),
    [etat, catalogue, pret],
  );
  return <PanierContexte.Provider value={valeur}>{children}</PanierContexte.Provider>;
}

export function usePanier(): Panier {
  const p = useContext(PanierContexte);
  if (!p) throw new Error("usePanier doit être utilisé dans <PanierProvider>.");
  return p;
}
