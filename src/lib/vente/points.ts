/**
 * Points Club gagnés pour un montant, pour les afficher à côté d'un produit
 * proposé (« + 4 points Club »). Règle d'Olaía, décidée le 20 nov. 2026 :
 * 1 € = 1 point, arrondi à l'inférieur, comme le calcule FIMIO. L'API borne
 * de FIMIO ne donne pas encore ce barème : le jour où elle le donne, le lire
 * là-bas plutôt qu'ici. Seul FIMIO crédite les points, à la commande payée.
 */
export const POINTS_PAR_EURO = 1;

export const pointsPour = (euros: number) => Math.floor(Math.max(0, euros) * POINTS_PAR_EURO + 1e-9);
