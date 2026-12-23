import { redirect } from "next/navigation";

import { ClubAccueil } from "@/components/borne/club-accueil";
import { clubConfigure } from "@/lib/fimio/club";

/** Étape Club entre l'accueil et la carte. Sans FIMIO, on va directement à la carte. */
export default function PageClub() {
  if (!clubConfigure()) redirect("/borne/carte");
  return <ClubAccueil />;
}
