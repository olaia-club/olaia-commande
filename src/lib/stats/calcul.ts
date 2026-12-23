/** Calcul des statistiques à partir des événements enregistrés par l'iPad. */
export type Ligne = {
  visite: string;
  type: string;
  ecran: string | null;
  cible: string | null;
  x: number | null;
  y: number | null;
  valeur: number | null;
  cree_le: string;
};

export const GRILLE = { colonnes: 32, lignes: 24 } as const;

type Compte = { nom: string; nombre: number; euros: number };

const ajouter = (m: Map<string, Compte>, nom: string, euros: number) => {
  const c = m.get(nom) ?? { nom, nombre: 0, euros: 0 };
  c.nombre += 1;
  c.euros += euros;
  m.set(nom, c);
};
const classer = (m: Map<string, Compte>, max = 10) => [...m.values()].sort((a, b) => b.nombre - a.nombre || b.euros - a.euros).slice(0, max);
const arrondi = (n: number) => Math.round(n * 100) / 100;

export function calculer(lignes: Ligne[], ecranChoisi: string | null) {
  const parType = (t: string) => lignes.filter((l) => l.type === t);
  const visites = (filtre: (l: Ligne) => boolean) => new Set(lignes.filter(filtre).map((l) => l.visite)).size;
  const somme = (t: string) => arrondi(parType(t).reduce((s, l) => s + Number(l.valeur ?? 0), 0));

  // Parcours : combien de visites arrivent à chaque étape.
  const parcours = [
    { etape: "Accueil", visites: visites((l) => l.type === "ecran" && l.ecran === "/borne") },
    { etape: "Carte", visites: visites((l) => l.type === "ecran" && l.ecran === "/borne/carte") },
    { etape: "Au moins un produit", visites: visites((l) => l.type === "ajout") },
    { etape: "Panier", visites: visites((l) => l.type === "ecran" && l.ecran === "/borne/panier") },
    { etape: "Commande", visites: visites((l) => l.type === "commande") },
  ];

  const commandes = parType("commande");
  const chiffre = somme("commande");

  // Temps entre la première touche et la commande, par visite (médiane).
  const debut = new Map<string, number>();
  for (const l of lignes) {
    const t = Date.parse(l.cree_le);
    if (!debut.has(l.visite) || t < debut.get(l.visite)!) debut.set(l.visite, t);
  }
  const durees = commandes.map((c) => (Date.parse(c.cree_le) - (debut.get(c.visite) ?? Date.parse(c.cree_le))) / 1000).sort((a, b) => a - b);
  const dureeMediane = durees.length ? durees[Math.floor(durees.length / 2)] : null;

  const vente = (vu: string, pris: string, refuse: string) => {
    const nbVu = parType(vu).length;
    const visitesPris = visites((l) => l.type === pris);
    return { vues: nbVu, prises: parType(pris).length, refus: parType(refuse).length, taux: nbVu ? visitesPris / visites((l) => l.type === vu) : null, euros: somme(pris) };
  };

  const ajouts = new Map<string, Compte>();
  for (const l of parType("ajout")) ajouter(ajouts, l.cible ?? "?", Number(l.valeur ?? 0));
  const retraits = new Map<string, Compte>();
  for (const l of parType("retrait")) ajouter(retraits, l.cible ?? "?", Number(l.valeur ?? 0));

  const abandons = parType("abandon");

  // Touches : par écran, puis carte de chaleur et boutons de l'écran choisi.
  const touches = parType("touche").filter((l) => l.x != null && l.y != null);
  const ecrans = new Map<string, number>();
  for (const t of touches) ecrans.set(t.ecran ?? "?", (ecrans.get(t.ecran ?? "?") ?? 0) + 1);
  const listeEcrans = [...ecrans.entries()].sort((a, b) => b[1] - a[1]).map(([nom, nombre]) => ({ nom, nombre }));
  const ecran = ecranChoisi && ecrans.has(ecranChoisi) ? ecranChoisi : (listeEcrans[0]?.nom ?? null);
  const grille = Array.from({ length: GRILLE.lignes }, () => Array<number>(GRILLE.colonnes).fill(0));
  const boutons = new Map<string, Compte>();
  for (const t of touches.filter((t) => t.ecran === ecran)) {
    const c = Math.min(GRILLE.colonnes - 1, Math.floor(t.x! * GRILLE.colonnes));
    const r = Math.min(GRILLE.lignes - 1, Math.floor(t.y! * GRILLE.lignes));
    grille[r][c] += 1;
    ajouter(boutons, t.cible ?? "À côté d'un bouton", 0);
  }

  return {
    visites: visites((l) => l.type === "touche"),
    commandes: commandes.length,
    chiffre,
    panierMoyen: commandes.length ? arrondi(chiffre / commandes.length) : null,
    dureeMediane,
    parcours,
    abandons: {
      nombre: abandons.length,
      euros: somme("abandon"),
      inactivite: abandons.filter((a) => a.cible === "inactivite").length,
      recommencer: abandons.filter((a) => a.cible === "recommencer").length,
    },
    avecCa: vente("avec_ca_vu", "avec_ca_pris", "avec_ca_refuse"),
    petitPlus: vente("petit_plus_vu", "petit_plus_pris", "petit_plus_refuse"),
    montee: { vues: parType("montee_vue").length, prises: parType("montee_prise").length, euros: somme("montee_prise") },
    club: { trouves: parType("club_trouve").length, crees: parType("club_cree").length, sans: parType("club_sans").length },
    produits: classer(ajouts),
    retires: classer(retraits, 5),
    ecrans: listeEcrans,
    ecran,
    grille,
    maxGrille: Math.max(0, ...grille.flat()),
    boutons: classer(boutons, 8),
  };
}
