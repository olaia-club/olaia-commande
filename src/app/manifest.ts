import type { MetadataRoute } from "next";

/**
 * Appli iPad ajoutée à l'écran d'accueil : s'ouvre sur /borne, en plein écran.
 * Le périmètre couvre tout le site, sinon iPadOS affiche une barre de navigateur
 * dès qu'on passe d'une page à l'autre (accueil, carte, panier…).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Olaía · Commande",
    short_name: "Olaía",
    description: "Commande sur iPad du coffee shop Olaía.",
    id: "/borne",
    start_url: "/borne",
    scope: "/",
    display: "fullscreen",
    orientation: "landscape",
    background_color: "#4A2616",
    theme_color: "#4A2616",
    icons: [
      { src: "/icons/olaia-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/olaia-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
