import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Version web de l'appli client (appli/, exportée dans public/appli) :
  // ses fichiers sont servis tels quels, toute autre adresse sous /appli
  // ouvre l'appli, qui affiche le bon onglet.
  async rewrites() {
    return [
      { source: "/appli", destination: "/appli/index.html" },
      { source: "/appli/:chemin*", destination: "/appli/index.html" },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
