import type { CodeAllergene } from "./allergenes";

/** Ce que le back-office ajoute à un produit Zelty. */
export type FicheProduit = {
  /** null : pas encore renseigné. [] : aucun des 14 allergènes. */
  allergenes: CodeAllergene[] | null;
  misEnAvant: boolean;
};

export type Offre = {
  id: string;
  titre: string;
  texte: string | null;
  /** AAAA-MM-JJ, inclus. null : sans limite. */
  debut: string | null;
  fin: string | null;
  active: boolean;
};

export type ReglagesIpad = {
  son: boolean;
  videoAccueil: string | null;
  veilleSecondes: number;
};

export const REGLAGES_PAR_DEFAUT: ReglagesIpad = { son: true, videoAccueil: null, veilleSecondes: 75 };

/** Offre visible ce jour-là (AAAA-MM-JJ, heure de Paris). */
export const offreDuJour = (o: Offre, jour: string) => o.active && (!o.debut || o.debut <= jour) && (!o.fin || jour <= o.fin);

/** Le jour à Paris, au format AAAA-MM-JJ. */
export const jourParis = (d = new Date()) => d.toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
