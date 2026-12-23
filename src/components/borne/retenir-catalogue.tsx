"use client";

import { useEffect } from "react";

import type { Catalogue } from "@/lib/zelty/lecture";

import { usePanier } from "./panier-context";

/** Donne la carte au panier, sans rien afficher. */
export function RetenirCatalogue({ catalogue }: { catalogue: Catalogue }) {
  const { retenirCatalogue } = usePanier();
  useEffect(() => retenirCatalogue(catalogue), [catalogue, retenirCatalogue]);
  return null;
}
