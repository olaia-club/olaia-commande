"use client";

import { useActionState } from "react";

import { enregistrerReglages } from "@/app/admin/actions";
import type { ReglagesIpad } from "@/lib/back-office/types";

const VEILLES = [45, 75, 120, 180];

export function FormulaireReglages({ reglages }: { reglages: ReglagesIpad }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerReglages, null);
  const veilles = VEILLES.includes(reglages.veilleSecondes) ? VEILLES : [...VEILLES, reglages.veilleSecondes].sort((a, b) => a - b);

  return (
    <form action={envoyer} className="flex max-w-2xl flex-col divide-y divide-trait rounded-2xl border border-trait bg-papier">
      <label className="flex cursor-pointer items-start justify-between gap-6 p-6">
        <span>
          <span className="block font-semibold">Sons</span>
          <span className="mt-1 block text-[15px] text-marron-doux">Un son doux quand un produit est ajouté, un autre quand la commande est validée.</span>
        </span>
        <input type="checkbox" name="son" defaultChecked={reglages.son} className="mt-1 size-5 shrink-0 accent-marron" />
      </label>

      <label className="flex flex-col gap-2 p-6">
        <span className="font-semibold">Vidéo d&apos;accueil</span>
        <span className="text-[15px] text-marron-doux">Adresse d&apos;une vidéo .mp4 en ligne, qui tourne en boucle, sans le son. Vide : la photo surf.</span>
        <input
          name="video"
          type="url"
          defaultValue={reglages.videoAccueil ?? ""}
          placeholder="https://…/accueil.mp4"
          className="mt-1 h-11 rounded-xl border border-trait bg-papier px-3 text-base outline-none focus:border-marron"
        />
      </label>

      <label className="flex items-start justify-between gap-6 p-6">
        <span>
          <span className="block font-semibold">Mise en veille</span>
          <span className="mt-1 block text-[15px] text-marron-doux">Sans contact pendant ce temps, l&apos;iPad demande « Tu es toujours là ? », puis vide le panier et revient à l&apos;accueil.</span>
        </span>
        <select name="veille" defaultValue={reglages.veilleSecondes} className="h-11 shrink-0 rounded-xl border border-trait bg-papier px-3 text-base outline-none focus:border-marron">
          {veilles.map((s) => (
            <option key={s} value={s}>
              {s < 120 ? `${s} s` : `${s / 60} min`}
            </option>
          ))}
        </select>
      </label>

      <div className="flex items-center justify-end gap-4 p-6">
        {etat && (
          <p role={etat.ok ? "status" : "alert"} className={`text-[15px] font-medium ${etat.ok ? "text-marron-doux" : "text-[#9a2a12]"}`}>
            {etat.ok ? "Enregistré." : etat.message}
          </p>
        )}
        <button type="submit" disabled={enCours} className="h-11 rounded-full bg-marron px-6 font-semibold text-papier disabled:bg-marron/50">
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
