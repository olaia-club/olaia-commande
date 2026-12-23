"use client";

import type { Evenement, TypeEvenement } from "@/lib/stats/types";

/**
 * Statistiques de l'appli iPad : les événements sont mis de côté puis envoyés
 * par paquets toutes les 5 s (et quand l'appli passe en arrière-plan), pour ne
 * jamais ralentir une touche. Une « visite » = une commande, avec un
 * identifiant tiré au hasard : rien ne relie une visite à une personne.
 */
let visite = nouvelId();
let enAttente: Evenement[] = [];
let minuteur: number | null = null;

function nouvelId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

/** Le client suivant commence une nouvelle visite. */
export function nouvelleVisite(): void {
  envoyer();
  visite = nouvelId();
}

export function suivre(type: TypeEvenement, details: Omit<Evenement, "visite" | "type" | "quand"> = {}): void {
  if (typeof window === "undefined") return;
  enAttente.push({ visite, type, ecran: details.ecran ?? ecranActuel(), quand: Date.now(), ...details });
  if (enAttente.length >= 50) envoyer();
  else minuteur ??= window.setTimeout(envoyer, 5000);
}

/** L'écran et, s'il y en a une, la fenêtre ouverte par-dessus (« /borne/carte · Avec ça ? »). */
export function ecranActuel(): string {
  const fenetre = document.querySelector<HTMLElement>(".borne [role=dialog], .borne [role=alertdialog]");
  const nom = fenetre?.getAttribute("aria-label") || (fenetre?.getAttribute("aria-labelledby") && document.getElementById(fenetre.getAttribute("aria-labelledby")!)?.textContent);
  return nom ? `${location.pathname} · ${nom.trim().slice(0, 40)}` : location.pathname;
}

function envoyer(): void {
  if (minuteur != null) window.clearTimeout(minuteur);
  minuteur = null;
  if (!enAttente.length) return;
  const paquet = enAttente;
  enAttente = [];
  const corps = JSON.stringify(paquet);
  // keepalive : le paquet part même si l'appli se ferme juste après.
  fetch("/api/stats", { method: "POST", body: corps, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => undefined);
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", envoyer);
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && envoyer());
}
