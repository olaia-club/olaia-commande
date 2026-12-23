/**
 * Sons de l'appli iPad : deux sons courts et doux, joués seulement à deux moments
 * (produit ajouté au panier, commande validée). Pas de son à chaque clic.
 *
 * Les sons sont synthétisés avec Web Audio : aucun fichier à charger, rien à
 * licencier. Le volume et le mode silencieux sont ceux de l'iPad.
 *
 * Le son se coupe pour tous les iPad dans le back-office (Réglages des iPad).
 * Pour un seul iPad : ouvrir une fois /borne?son=0 (et ?son=1 pour le remettre),
 * le choix est gardé sur cet iPad.
 */

import { reglagesBorne } from "@/components/borne/reglages";

const CLE = "olaia-son";

let contexte: AudioContext | null = null;

function sonActif(): boolean {
  if (!reglagesBorne.son) return false;
  try {
    const demande = new URLSearchParams(window.location.search).get("son");
    if (demande === "0" || demande === "1") localStorage.setItem(CLE, demande);
    return localStorage.getItem(CLE) !== "0";
  } catch {
    return true;
  }
}

function audio(): AudioContext | null {
  if (typeof window === "undefined" || !sonActif()) return null;
  try {
    contexte ??= new AudioContext();
    // Safari suspend le contexte tant qu'il n'y a pas eu de geste : on est toujours dans un tap ici.
    if (contexte.state === "suspended") void contexte.resume();
    return contexte;
  } catch {
    return null;
  }
}

/** Une note douce : attaque rapide, extinction lente, avec une légère harmonique pour le timbre. */
function note(ctx: AudioContext, frequence: number, debut: number, duree: number, volume: number) {
  const t = ctx.currentTime + debut;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  gain.connect(ctx.destination);

  for (const [multiple, part] of [
    [1, 1],
    [2, 0.18],
  ] as const) {
    const osc = ctx.createOscillator();
    const niveau = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequence * multiple;
    niveau.gain.value = part;
    osc.connect(niveau).connect(gain);
    osc.start(t);
    osc.stop(t + duree + 0.05);
  }
}

/** Produit ajouté au panier : deux notes brèves, montantes. */
export function sonAjout() {
  const ctx = audio();
  if (!ctx) return;
  note(ctx, 784, 0, 0.16, 0.09); // sol
  note(ctx, 1047, 0.07, 0.22, 0.08); // do
}

/** Commande validée : petit accord arpégé, un peu plus long. */
export function sonCommande() {
  const ctx = audio();
  if (!ctx) return;
  note(ctx, 523, 0, 0.5, 0.09); // do
  note(ctx, 659, 0.1, 0.5, 0.08); // mi
  note(ctx, 784, 0.2, 0.55, 0.08); // sol
  note(ctx, 1047, 0.32, 0.8, 0.07); // do aigu
}
