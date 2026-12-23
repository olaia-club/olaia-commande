import Image from "next/image";
import Link from "next/link";

import { OffreAccueil } from "@/components/borne/offre-accueil";
import { lireOffres, lireReglages, sansBloquer } from "@/lib/back-office/lecture";
import { REGLAGES_PAR_DEFAUT } from "@/lib/back-office/types";
import { clubConfigure } from "@/lib/fimio/club";

/**
 * Accueil de l'appli iPad, en boucle quand personne ne commande. La vidéo
 * d'Olaía se règle dans le back-office (ou NEXT_PUBLIC_BORNE_VIDEO) ; sans
 * elle, la photo surf de la charte, qui avance lentement. L'offre du moment,
 * saisie dans le back-office, s'affiche au-dessus du bouton. « Commander » propose
 * d'abord le Club (numéro FIMIO), quand FIMIO est relié.
 */
export default async function AccueilBorne() {
  const [reglages, offres] = await Promise.all([sansBloquer(lireReglages, REGLAGES_PAR_DEFAUT), sansBloquer(lireOffres, [])]);
  const video = reglages.videoAccueil || process.env.NEXT_PUBLIC_BORNE_VIDEO;

  return (
    <Link href={clubConfigure() ? "/borne/club" : "/borne/carte"} className="relative block flex-1 overflow-hidden bg-marron-fonce text-papier" aria-label="Touche l'écran pour commander">
      {video ? (
        <video className="absolute inset-0 size-full object-cover" src={video} poster="/borne/accueil-surf.jpg" autoPlay muted loop playsInline />
      ) : (
        <Image src="/borne/accueil-surf.jpg" alt="" fill priority sizes="100vw" className="borne-derive object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-marron-fonce/85 via-marron-fonce/35 to-marron-fonce/30" />

      <div className="relative flex h-full flex-col justify-between p-14">
        <Image src="/brand/site/logo-olaia-tagline-creme.svg" alt="Olaía, good coffee, good vibes" width={210} height={114} priority className="h-[114px] w-auto self-start" />

        <div>
          <div className="mb-10">
            <OffreAccueil offres={offres} />
          </div>
          <h1 className="font-serif text-[104px] leading-none font-light tracking-[-0.025em]">
            Bienvenue au <em className="text-accent">spot</em>.
          </h1>
          <p className="mt-4 font-serif text-4xl text-papier/90 italic">Touche l&apos;écran pour commander.</p>
          <span className="mt-12 inline-flex h-24 items-center gap-4 rounded-none bg-creme px-14 text-lg font-medium uppercase tracking-[0.14em] text-marron">
            Commander
            <span aria-hidden>→</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
