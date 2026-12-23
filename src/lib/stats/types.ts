/** Ce que l'appli iPad enregistre pour les statistiques (rien de personnel). */
export const TYPES_EVENEMENT = [
  "ecran", // un écran ou une fenêtre s'affiche
  "touche", // une touche sur l'écran (position + bouton touché)
  "ajout", // un produit ajouté au panier
  "retrait", // un produit retiré du panier
  "avec_ca_vu",
  "avec_ca_pris",
  "avec_ca_refuse",
  "petit_plus_vu",
  "petit_plus_pris",
  "petit_plus_refuse",
  "montee_vue",
  "montee_prise",
  "club_trouve",
  "club_cree",
  "club_sans",
  "commande", // commande validée (total dans valeur)
  "abandon", // panier vidé sans commander (cible : inactivité ou recommencer)
] as const;

export type TypeEvenement = (typeof TYPES_EVENEMENT)[number];

export type Evenement = {
  visite: string;
  type: TypeEvenement;
  ecran?: string | null;
  cible?: string | null;
  x?: number | null;
  y?: number | null;
  valeur?: number | null;
  /** Moment de l'événement sur l'iPad (ms) : les envois sont groupés. */
  quand?: number;
};
