"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { ecranActuel, nouvelleVisite, suivre } from "./suivi";

/** Le libellé du bouton touché, tel que le client le lit. */
function libelle(cible: EventTarget | null): string | null {
  const el = cible instanceof Element ? cible.closest("button, a, [role=tab], input, label") : null;
  if (!el) return null;
  const texte = el.getAttribute("aria-label") || (el as HTMLElement).innerText || el.textContent || "";
  // Sans les prix : « Espresso 3,50 » et « Espresso » comptent pour le même bouton.
  return (
    texte
      .replace(/\s+/g, " ")
      .replace(/\s*\+?\s*\d+,\d{2}\s*€?/g, "")
      .trim()
      .slice(0, 60) || null
  );
}

/**
 * Enregistre chaque écran affiché et chaque touche (position sur l'écran, de 0
 * à 1, et bouton touché) : de quoi dessiner, dans le back-office, où les
 * clients touchent et où ils s'arrêtent.
 */
export function SuiviTouches() {
  const chemin = usePathname();

  useEffect(() => {
    // Retour à l'accueil : le client suivant commence une nouvelle visite.
    if (chemin === "/borne") nouvelleVisite();
    suivre("ecran", { ecran: chemin });
  }, [chemin]);

  useEffect(() => {
    const toucher = (e: PointerEvent) => {
      const zone = document.querySelector<HTMLElement>(".borne")?.getBoundingClientRect();
      if (!zone?.width || !zone.height) return;
      const x = (e.clientX - zone.left) / zone.width;
      const y = (e.clientY - zone.top) / zone.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
      suivre("touche", { ecran: ecranActuel(), cible: libelle(e.target), x, y });
    };
    window.addEventListener("pointerdown", toucher, { passive: true, capture: true });
    return () => window.removeEventListener("pointerdown", toucher, { capture: true });
  }, []);

  return null;
}
