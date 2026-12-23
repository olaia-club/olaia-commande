"use client";

import { useEffect } from "react";

/**
 * iPadOS, appli ouverte depuis l'écran d'accueil : la hauteur CSS de la fenêtre
 * (100vh, innerHeight) oublie parfois la barre d'état et laisse une bande vide
 * en bas. En mode écran d'accueil l'appli occupe tout l'écran : on prend donc la
 * taille de l'écran, dans le bon sens. Dans Safari, la hauteur de la fenêtre.
 */
function hauteur(): number {
  const ecranAccueil =
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches;
  if (!ecranAccueil) return window.innerHeight;
  const { width, height } = window.screen;
  const paysage = window.innerWidth > window.innerHeight;
  const h = paysage ? Math.min(width, height) : Math.max(width, height);
  // Garde-fou (écran partagé, Stage Manager) : jamais moins que la fenêtre réelle.
  return Math.abs(h - window.innerHeight) <= 60 ? Math.max(h, window.innerHeight) : window.innerHeight;
}

export function HauteurEcran() {
  useEffect(() => {
    const appliquer = () => document.documentElement.style.setProperty("--hauteur-ecran", `${hauteur()}px`);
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
