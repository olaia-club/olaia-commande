/**
 * Upselling de l'appli iPad : quoi proposer en plus, pour augmenter le ticket
 * moyen sans gêner le client. Fonctions pures, sans réseau : elles ne lisent
 * que la carte (Zelty, ou la carte d'exemple) et le panier.
 *
 * Un type refusé (« Non merci ») n'est plus proposé pendant la commande.
 *
 * Les règles sont volontairement simples et lisibles par l'équipe :
 *  - une boisson ajoutée appelle une douceur ;
 *  - un plat salé appelle une boisson, ou une douceur s'il y en a déjà une ;
 *  - une douceur appelle une boisson ;
 *  - jamais un produit déjà dans le panier, jamais un produit à options
 *    obligatoires (il faut pouvoir l'ajouter d'un seul geste) ;
 *  - au plus 3 produits, les moins chers d'abord : c'est l'ajout facile.
 *
 * Le type de chaque catégorie se déduit de son nom (« Cafés », « Douceurs »…).
 * Quand le back-office existera, l'équipe pourra choisir elle-même les
 * produits mis en avant ; ces règles resteront le choix par défaut.
 */

import type { Catalogue, Plat } from "@/lib/zelty/lecture";

export type TypeProduit = "boisson" | "douceur" | "sale";

const BOISSON = /caf[eé]|boisson|glac|jus|smoothie|th[eé]s?\b|chocolat|latte|limonade|soft|drink|coffee/i;
const DOUCEUR = /douceur|p[aâ]tiss|viennois|g[aâ]teau|cookie|dessert|sucr[eé]|biscuit|cake|muffin/i;

export function typeDeCategorie(nom: string): TypeProduit {
  if (DOUCEUR.test(nom)) return "douceur";
  if (BOISSON.test(nom)) return "boisson";
  return "sale";
}

/** Le type d'un plat, d'après sa première catégorie connue. */
export function typeDePlat(plat: Plat, catalogue: Catalogue): TypeProduit | null {
  for (const id of plat.categories) {
    const c = catalogue.categories.find((x) => x.id === id);
    if (c) return typeDeCategorie(c.nom);
  }
  return null;
}

/** Ajoutable d'un seul geste : aucun groupe d'options obligatoire. */
export function ajoutableDirect(plat: Plat, catalogue: Catalogue): boolean {
  return !plat.options.some((id) => (catalogue.options[id]?.min ?? 0) > 0);
}

export type Proposition = { type: TypeProduit; titre: string; plats: Plat[] };

const TITRES: Record<TypeProduit, string> = {
  douceur: "Une petite douceur avec ?",
  boisson: "Et pour boire ?",
  sale: "Encore un petit creux ?",
};

function candidats(catalogue: Catalogue, type: TypeProduit, dejaPris: Set<string>, max: number): Plat[] {
  return catalogue.plats
    .filter((p) => !dejaPris.has(p.id) && typeDePlat(p, catalogue) === type && ajoutableDirect(p, catalogue))
    .sort((a, b) => a.prix - b.prix)
    .slice(0, max);
}

/** Ce qui manque au panier, dans l'ordre où on le propose. */
function manques(types: Set<TypeProduit | null>, apresAjoutDe: TypeProduit | null): TypeProduit[] {
  const ordre: TypeProduit[] =
    apresAjoutDe === "boisson" ? ["douceur"] : apresAjoutDe === "sale" ? ["boisson", "douceur"] : apresAjoutDe === "douceur" ? ["boisson"] : ["boisson", "douceur"];
  return ordre.filter((t) => !types.has(t));
}

/**
 * Juste après un ajout : 1 à 3 produits qui vont avec, ou null s'il n'y a
 * rien de pertinent (le panier a déjà de quoi boire et une douceur…).
 */
export function suggestionsApresAjout(
  catalogue: Catalogue,
  platAjoute: Plat,
  panierPlatIds: string[],
  refuses: ReadonlySet<TypeProduit> = new Set(),
  max = 3,
): Proposition | null {
  const pris = new Set(panierPlatIds);
  const types = new Set(panierPlatIds.map((id) => catalogue.plats.find((p) => p.id === id)).map((p) => (p ? typeDePlat(p, catalogue) : null)));
  for (const type of manques(types, typeDePlat(platAjoute, catalogue)).filter((t) => !refuses.has(t))) {
    const plats = candidats(catalogue, type, pris, max);
    if (plats.length) return { type, titre: TITRES[type], plats };
  }
  return null;
}

/**
 * Dans le panier, avant de valider : toujours un « petit plus », tant que la
 * carte a quelque chose à proposer. D'abord ce qui manque (de quoi boire, une
 * douceur), sinon une autre douceur ou une autre boisson que celles déjà
 * prises. Les « Non merci » de la fenêtre « Avec ça ? » ne comptent pas ici :
 * le panier est la dernière occasion, et il a son propre « Non merci ».
 */
export function suggestionsPanier(catalogue: Catalogue, panierPlatIds: string[], max = 3): Proposition | null {
  if (!panierPlatIds.length) return null;
  const pris = new Set(panierPlatIds);
  const types = new Set(panierPlatIds.map((id) => catalogue.plats.find((p) => p.id === id)).map((p) => (p ? typeDePlat(p, catalogue) : null)));
  const ordre = [...new Set<TypeProduit>([...manques(types, null), "douceur", "boisson"])];
  for (const type of ordre) {
    const plats = candidats(catalogue, type, pris, max);
    if (plats.length) return { type, titre: type === "douceur" ? "Un petit plus avant de valider ?" : TITRES[type], plats };
  }
  return null;
}

/**
 * Montée en gamme : la version plus généreuse du même produit, si la carte en
 * a une (« Double espresso » pour « Espresso »). Seulement un nom qui reprend
 * le produit avec « double », « grand », « XL » ou « large » devant, dans la
 * même catégorie, et un écart de 2 € au plus : jamais un autre produit.
 */
export function monteeEnGamme(catalogue: Catalogue, plat: Plat): { plat: Plat; ecart: number } | null {
  const base = plat.nom.trim().toLowerCase();
  const plusGenereux = (nom: string) => {
    const n = nom.trim().toLowerCase();
    return ["double ", "grand ", "xl ", "large "].some((avant) => n === avant + base);
  };
  const meilleur = catalogue.plats
    .filter((p) => p.id !== plat.id && p.categories.some((c) => plat.categories.includes(c)) && plusGenereux(p.nom) && p.prix > plat.prix && p.prix - plat.prix <= 2)
    .sort((a, b) => a.prix - b.prix)[0];
  return meilleur ? { plat: meilleur, ecart: Math.round((meilleur.prix - plat.prix) * 100) / 100 } : null;
}
