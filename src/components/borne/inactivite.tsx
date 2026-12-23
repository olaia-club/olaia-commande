"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { usePanier } from "./panier-context";
import { reglagesBorne } from "./reglages";

const COMPTE_A_REBOURS = 15;

/**
 * Sur l'iPad, le client suivant ne doit jamais tomber sur la commande du
 * précédent : après 75 s sans contact (réglable dans le back-office), on demande « Tu es toujours là ? »,
 * puis on vide le panier et on revient à l'accueil.
 */
export function Inactivite() {
  const chemin = usePathname();
  const router = useRouter();
  const { vider } = usePanier();
  const [restant, setRestant] = useState<number | null>(null);
  const dernierContact = useRef(0);

  // L'écran de fin a son propre retour à l'accueil.
  const surAccueil = chemin === "/borne" || chemin === "/borne/merci";

  useEffect(() => {
    if (surAccueil) return;
    dernierContact.current = Date.now();
    const toucher = () => {
      dernierContact.current = Date.now();
      setRestant(null);
    };
    window.addEventListener("pointerdown", toucher, { passive: true });
    const minuteur = window.setInterval(() => {
      const inactif = (Date.now() - dernierContact.current) / 1000;
      const apres = reglagesBorne.veilleSecondes;
      if (inactif < apres) return;
      const reste = Math.ceil(apres + COMPTE_A_REBOURS - inactif);
      if (reste > 0) {
        setRestant(reste);
        return;
      }
      setRestant(null);
      vider("inactivite");
      router.replace("/borne");
    }, 500);
    return () => {
      window.removeEventListener("pointerdown", toucher);
      window.clearInterval(minuteur);
    };
  }, [surAccueil, router, vider]);

  if (surAccueil || restant == null) return null;

  return (
    <div className="borne-voile fixed inset-0 z-50 flex justify-center bg-marron-fonce/45 backdrop-blur-sm" role="alertdialog" aria-modal="true" aria-labelledby="inactif-titre">
      <div className="my-auto flex w-[440px] shrink-0 flex-col items-center gap-5 rounded-[28px] bg-papier p-10 text-center shadow-2xl">
        <h2 id="inactif-titre" className="font-serif text-4xl">
          Tu es toujours là&nbsp;?
        </h2>
        <p className="text-lg text-marron-doux">Sans réponse, on repart de zéro dans {restant}&nbsp;s.</p>
        <button type="button" className="h-16 w-full rounded-none bg-marron text-lg font-medium uppercase tracking-[0.14em] text-papier">
          Je suis là
        </button>
      </div>
    </div>
  );
}
