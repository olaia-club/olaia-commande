"use client";

import { useEffect } from "react";

/**
 * iPadOS, appli ouverte depuis l'écran d'accueil : la hauteur CSS de l'écran est
 * parfois fausse et laisse une bande vide en bas. On prend la vraie hauteur de la
 * fenêtre et on la garde à jour (rotation, clavier).
 */
export function HauteurEcran() {
  useEffect(() => {
    const appliquer = () => document.documentElement.style.setProperty("--hauteur-ecran", `${window.innerHeight}px`);
    appliquer();
    window.addEventListener("resize", appliquer);
    window.visualViewport?.addEventListener("resize", appliquer);
    return () => {
      window.removeEventListener("resize", appliquer);
      window.visualViewport?.removeEventListener("resize", appliquer);
    };
  }, []);
  return null;
}
