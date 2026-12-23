"use client";

import { useRouter } from "next/navigation";

import { FenetreClub } from "./club-borne";
import { usePanier } from "./panier-context";

/** Juste après « Commander » : le Club d'abord (numéro ou carte Wallet), ou on passe. */
export function ClubAccueil() {
  const router = useRouter();
  const { choisirMembre } = usePanier();
  const versCarte = () => router.replace("/borne/carte");
  return (
    <div className="relative flex-1 bg-creme">
      <FenetreClub
        debut
        fermer={versCarte}
        valider={(m) => {
          choisirMembre(m);
          versCarte();
        }}
      />
    </div>
  );
}
