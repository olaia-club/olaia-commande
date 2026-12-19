"use client";

import { useEffect } from "react";

import { REGLAGES_PAR_DEFAUT, type ReglagesIpad } from "@/lib/back-office/types";

/**
 * Réglages communs des iPad, saisis dans le back-office. Gardés en mémoire du
 * module : les sons et la mise en veille les lisent au moment où ils servent.
 */
export const reglagesBorne: ReglagesIpad = { ...REGLAGES_PAR_DEFAUT };

export function AppliquerReglages({ reglages }: { reglages: ReglagesIpad }) {
  useEffect(() => {
    Object.assign(reglagesBorne, reglages);
  }, [reglages]);
  return null;
}
