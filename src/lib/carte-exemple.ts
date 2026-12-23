import type { Catalogue, GroupeOptions, Plat } from "@/lib/zelty/lecture";

/**
 * Carte d'EXEMPLE, en attendant la clé API Zelty d'Olaía. Depuis le 23 déc.
 * 2026, elle reprend la carte imprimée d'Olaía (artefact « Carte Olaía »,
 * enregistrée le 20 déc. 2026) : mêmes produits, descriptions et prix.
 * L'appli l'affiche toujours avec la mention « Carte d'exemple » : Zelty
 * reste la seule source qui fait foi. Dès que ZELTY_API_KEY est renseignée,
 * la vraie carte Zelty la remplace et ce fichier ne sert plus.
 *
 * Pas encore repris faute de prix sur la carte imprimée : « Thé glacé maison »
 * et « Banana bread ».
 */

const groupes: GroupeOptions[] = [
  {
    id: "personnalisation",
    nom: "Personnalisation",
    min: 0,
    max: 1,
    choix: [{ id: "lait-vegetal", nom: "Lait végétal", supplement: 0.5 }],
  },
  {
    id: "extras",
    nom: "Extras",
    min: 0,
    max: 1,
    choix: [{ id: "fruit", nom: "Supplément fruit", supplement: 1 }],
  },
];

// Une seule taille chez Olaía (décidé le 23 déc. 2026).
const LAIT = ["personnalisation"];

const plats: Plat[] = [
  // Boissons chaudes : cafés
  { id: "espresso", nom: "Espresso", description: "Notre grain du moment, court et intense.", prix: 3.5, photo: null, categories: ["chaudes"], options: [] },
  { id: "double-espresso", nom: "Double espresso", description: null, prix: 3.8, photo: null, categories: ["chaudes"], options: [] },
  { id: "allonge", nom: "Allongé", description: null, prix: 4.1, photo: null, categories: ["chaudes"], options: [] },
  { id: "flat-white", nom: "Flat white", description: "Double ristretto, lait velouté.", prix: 4.8, photo: null, categories: ["chaudes"], options: LAIT },
  { id: "cappuccino", nom: "Cappuccino", description: "Espresso, lait chaud et mousse onctueuse.", prix: 5.5, photo: null, categories: ["chaudes"], options: LAIT },
  { id: "latte", nom: "Latte", description: "Espresso et lait.", prix: 5.5, photo: null, categories: ["chaudes"], options: LAIT },
  // Boissons chaudes : douceurs
  { id: "chai-latte", nom: "Chaï latte", description: "Chaï et lait.", prix: 4.5, photo: null, categories: ["chaudes"], options: LAIT },
  { id: "matcha-latte", nom: "Matcha latte", description: "Matcha et lait.", prix: 7.1, photo: null, categories: ["chaudes"], options: LAIT },
  { id: "chocolat-chaud", nom: "Chocolat chaud", description: "Chocolat et lait.", prix: 5, photo: null, categories: ["chaudes"], options: LAIT },
  { id: "the-dammann", nom: "Thé Dammann", description: "Thés Dammann Frères.", prix: 3.9, photo: null, categories: ["chaudes"], options: [] },
  // Boissons glacées
  { id: "matcha-glace", nom: "Matcha glacé", description: "Matcha, lait et glaçons.", prix: 7.4, photo: null, categories: ["glacees"], options: [] },
  { id: "coco-matcha", nom: "Coco matcha", description: "Matcha et préparation coco maison.", prix: 7.7, photo: null, categories: ["glacees"], options: [] },
  { id: "ube-glace", nom: "Ubé glacé", description: "Ubé, lait et glaçons.", prix: 5, photo: null, categories: ["glacees"], options: [] },
  { id: "cold-brew", nom: "Cold brew", description: "Infusé lentement à froid, doux et rond.", prix: 4.8, photo: null, categories: ["glacees"], options: [] },
  // Jus frais
  { id: "sunshine", nom: "Sunshine", description: "Orange, mangue, carotte, ananas, curcuma, citron.", prix: 6.9, photo: null, categories: ["jus"], options: [] },
  { id: "green-machine", nom: "Green machine", description: "Concombre, pomme verte, kale, céleri, épinard, citron vert, menthe.", prix: 6.9, photo: null, categories: ["jus"], options: [] },
  { id: "wake-me-up", nom: "Wake me up", description: "Pomme, gingembre, citron, curcuma, poivre noir, une pointe de cayenne.", prix: 6.9, photo: null, categories: ["jus"], options: [] },
  // Softs
  { id: "coco-water", nom: "Coco water", description: "Eau de coco et purée de coco · 33 cl.", prix: 5.9, photo: null, categories: ["softs"], options: [] },
  { id: "pacific-lemon", nom: "Pacific lemon", description: "Citron et eau pétillante · 33 cl.", prix: 4.9, photo: null, categories: ["softs"], options: [] },
  { id: "ginger-beer", nom: "Ginger beer", description: "33 cl.", prix: 4.2, photo: null, categories: ["softs"], options: [] },
  { id: "limonade", nom: "Limonade artisanale", description: "33 cl.", prix: 3.5, photo: null, categories: ["softs"], options: [] },
  // Bagels
  { id: "bagel-beef", nom: "Bagel beef", description: "Pastrami de bœuf, cheddar fondu, cream cheese, pousses de salade, oignons rouges pickles, sauce barbecue.", prix: 11, photo: null, categories: ["bagels"], options: [] },
  { id: "bagel-salmon", nom: "Bagel salmon", description: "Saumon fumé, cream cheese, avocat, concombre, oignons rouges pickles, citron, aneth.", prix: 11, photo: null, categories: ["bagels"], options: [] },
  { id: "bagel-vege", nom: "Bagel végé", description: "Tomates séchées, cream cheese, avocat, concombre, oignons rouges pickles, citron, aneth.", prix: 11, photo: null, categories: ["bagels"], options: [] },
  // Sucré & bowls (bowls sur base yaourt grec)
  { id: "mini-madeleines", nom: "Mini-madeleines", description: "Beurre noisette et fleur d’oranger.", prix: 4.9, photo: null, categories: ["sucre"], options: [] },
  { id: "banana-break", nom: "Bowl Banana break", description: "Yaourt grec, banane caramélisée, granola maison, noix de pécan, caramel beurre salé, fleur de sel.", prix: 8.9, photo: null, categories: ["sucre"], options: ["extras"] },
  { id: "apple-sunset", nom: "Bowl Apple sunset", description: "Yaourt grec, pomme, granola maison, amandes, sirop d’érable.", prix: 8.9, photo: null, categories: ["sucre"], options: ["extras"] },
  { id: "sunny-cacao", nom: "Bowl Sunny cacao", description: "Yaourt grec, orange, granola maison, chocolat noir, cannelle.", prix: 8.9, photo: null, categories: ["sucre"], options: ["extras"] },
  { id: "berry-wave", nom: "Bowl Berry wave", description: "Yaourt grec, myrtille, framboise, banane, praliné noisette, chocolat noir.", prix: 8.9, photo: null, categories: ["sucre"], options: ["extras"] },
];

export const CARTE_EXEMPLE: Catalogue = {
  categories: [
    { id: "chaudes", nom: "Boissons chaudes" },
    { id: "glacees", nom: "Boissons glacées" },
    { id: "jus", nom: "Jus frais" },
    { id: "softs", nom: "Softs" },
    { id: "bagels", nom: "Bagels" },
    { id: "sucre", nom: "Sucré & bowls" },
  ],
  plats,
  options: Object.fromEntries(groupes.map((g) => [g.id, g])),
};
