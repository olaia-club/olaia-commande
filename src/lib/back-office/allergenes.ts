/** Les 14 allergènes à déclarer (règlement INCO), dans l'ordre de la liste officielle. */
export const ALLERGENES = [
  { code: "gluten", nom: "Gluten" },
  { code: "crustaces", nom: "Crustacés" },
  { code: "oeufs", nom: "Œufs" },
  { code: "poissons", nom: "Poissons" },
  { code: "arachides", nom: "Arachides" },
  { code: "soja", nom: "Soja" },
  { code: "lait", nom: "Lait" },
  { code: "fruits_a_coque", nom: "Fruits à coque" },
  { code: "celeri", nom: "Céleri" },
  { code: "moutarde", nom: "Moutarde" },
  { code: "sesame", nom: "Sésame" },
  { code: "sulfites", nom: "Sulfites" },
  { code: "lupin", nom: "Lupin" },
  { code: "mollusques", nom: "Mollusques" },
] as const;

export type CodeAllergene = (typeof ALLERGENES)[number]["code"];

const CODES = new Set<string>(ALLERGENES.map((a) => a.code));
export const estAllergene = (c: string): c is CodeAllergene => CODES.has(c);
export const nomAllergene = (c: string) => ALLERGENES.find((a) => a.code === c)?.nom ?? c;
