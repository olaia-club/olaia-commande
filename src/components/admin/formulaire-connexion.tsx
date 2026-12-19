"use client";

import { useSearchParams } from "next/navigation";
import { useActionState, useEffect } from "react";

import { seConnecter } from "@/app/admin/actions";

export function FormulaireConnexion({ configure }: { configure: boolean }) {
  const refuse = useSearchParams().get("refuse") === "1";
  const [etat, envoyer, enCours] = useActionState(seConnecter, null);
  const connecte = etat?.ok === true;

  // Rechargement complet : la session vient d'être posée en cookie.
  useEffect(() => {
    // Rechargement complet voulu : une navigation client garderait la page /admin d'avant la connexion.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (connecte) window.location.assign("/admin");
  }, [connecte]);

  if (!configure)
    return <p className="rounded-xl bg-sable px-4 py-3 text-[15px]">Le back-office n&apos;est pas encore relié à sa base de données (Supabase). La connexion ouvrira dès qu&apos;il le sera.</p>;

  return (
    <form action={envoyer} className="flex flex-col gap-4">
      {refuse && (
        <p role="alert" className="rounded-xl bg-sable px-4 py-3 text-[15px]">
          Ce compte n&apos;a pas accès au back-office. Demande au gérant de t&apos;ajouter à l&apos;équipe.
        </p>
      )}
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Adresse e-mail
        <input name="email" type="email" autoComplete="username" required className="h-12 rounded-xl border border-trait bg-papier px-4 text-base font-normal outline-none focus:border-marron" />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Mot de passe
        <input name="mot_de_passe" type="password" autoComplete="current-password" required className="h-12 rounded-xl border border-trait bg-papier px-4 text-base font-normal outline-none focus:border-marron" />
      </label>
      {etat && !etat.ok && (
        <p role="alert" className="text-[15px] font-medium text-[#9a2a12]">
          {etat.message}
        </p>
      )}
      <button type="submit" disabled={enCours || connecte} className="mt-2 h-12 rounded-full bg-marron font-semibold text-papier disabled:bg-marron/50">
        {enCours || connecte ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
