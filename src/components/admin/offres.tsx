"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";

import { activerOffre, creerOffre, supprimerOffre } from "@/app/admin/actions";
import { jourParis, offreDuJour, type Offre } from "@/lib/back-office/types";

const dateLisible = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

function periode(o: Offre) {
  if (o.debut && o.fin) return `Du ${dateLisible(o.debut)} au ${dateLisible(o.fin)}`;
  if (o.debut) return `À partir du ${dateLisible(o.debut)}`;
  if (o.fin) return `Jusqu'au ${dateLisible(o.fin)}`;
  return "Sans date de fin";
}

const champ = "h-11 rounded-xl border border-trait bg-papier px-3 text-base font-normal outline-none focus:border-marron";

export function GestionOffres({ offres }: { offres: Offre[] }) {
  const [etat, envoyer, enCours] = useActionState(creerOffre, null);
  const formulaire = useRef<HTMLFormElement>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enAttente, demarrer] = useTransition();
  const jour = jourParis();

  useEffect(() => {
    if (etat?.ok) formulaire.current?.reset();
  }, [etat]);

  const agir = (action: () => Promise<{ ok: boolean; message?: string }>) => {
    setErreur(null);
    demarrer(async () => {
      const r = await action();
      if (!r.ok) setErreur(r.message ?? "Erreur.");
    });
  };

  return (
    <div className="grid max-w-5xl items-start gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        {erreur && (
          <p role="alert" className="mb-4 rounded-xl bg-sable px-4 py-3 text-[15px]">
            {erreur}
          </p>
        )}
        {offres.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-trait px-6 py-10 text-center text-[15px] text-marron-doux">Aucune offre pour l&apos;instant.</p>
        ) : (
          <ul className={`divide-y divide-trait rounded-2xl border border-trait bg-papier ${enAttente ? "opacity-70" : ""}`}>
            {offres.map((o) => {
              const visible = offreDuJour(o, jour);
              const passee = !!o.fin && o.fin < jour;
              return (
                <li key={o.id} className="flex items-start gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{o.titre}</p>
                    {o.texte && <p className="mt-0.5 text-[15px] text-marron-doux">{o.texte}</p>}
                    <p className="mt-2 flex items-center gap-2 text-sm text-marron-doux">
                      <span aria-hidden className={`size-2 rounded-full ${visible ? "bg-[#3f7a3a]" : "bg-trait"}`} />
                      {visible ? "Affichée aujourd'hui" : !o.active ? "En pause" : passee ? "Terminée" : "Programmée"} · {periode(o)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button type="button" onClick={() => agir(() => activerOffre(o.id, !o.active))} className="h-9 rounded-full border border-trait px-4 text-sm font-semibold hover:bg-sable/60">
                      {o.active ? "Mettre en pause" : "Réactiver"}
                    </button>
                    <button
                      type="button"
                      onClick={() => agir(() => supprimerOffre(o.id))}
                      aria-label={`Supprimer ${o.titre}`}
                      className="h-9 rounded-full px-3 text-sm font-semibold text-marron-doux hover:bg-sable/60"
                    >
                      Supprimer
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-3 text-sm text-marron-doux">Si plusieurs offres tombent le même jour, l&apos;iPad montre la plus récente.</p>
      </div>

      <form ref={formulaire} action={envoyer} className="flex flex-col gap-4 rounded-2xl border border-trait bg-papier p-6">
        <h2 className="text-lg font-semibold">Nouvelle offre</h2>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Titre
          <input name="titre" required maxLength={60} placeholder="Le latte d'hiver est arrivé" className={champ} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Texte <span className="font-normal text-marron-doux">(facultatif)</span>
          <textarea name="texte" maxLength={140} rows={3} placeholder="Cannelle, sirop d'érable, lait d'avoine." className="rounded-xl border border-trait bg-papier px-3 py-2 text-base font-normal outline-none focus:border-marron" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Du
            <input name="debut" type="date" className={champ} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            Au
            <input name="fin" type="date" className={champ} />
          </label>
        </div>
        {etat && !etat.ok && (
          <p role="alert" className="text-[15px] font-medium text-[#9a2a12]">
            {etat.message}
          </p>
        )}
        <button type="submit" disabled={enCours} className="h-11 rounded-full bg-marron font-semibold text-papier disabled:bg-marron/50">
          {enCours ? "Enregistrement…" : "Publier sur l'iPad"}
        </button>
      </form>
    </div>
  );
}
