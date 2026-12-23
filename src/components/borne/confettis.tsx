import type { CSSProperties } from "react";

// Couleurs de la charte : marron, sable, statuts du Club (doré, sable, écume).
const COULEURS = ["#541f09", "#cfaa80", "#d5ae52", "#e5d9cb", "#7a5444", "#c9cdd2"];
const NOMBRE = 42;

// Pseudo-aléatoire fixe : mêmes confettis au rendu serveur et client.
function hasard(i: number, graine: number) {
  const x = Math.sin(i * 12.9898 + graine * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Pluie de confettis, une seule fois, à l'arrivée sur l'écran de fin. */
export function Confettis() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {Array.from({ length: NOMBRE }, (_, i) => {
        const rond = hasard(i, 5) > 0.6;
        const style = {
          left: `${hasard(i, 1) * 100}%`,
          width: rond ? 12 : 10,
          height: rond ? 12 : 18,
          background: COULEURS[i % COULEURS.length],
          borderRadius: rond ? 999 : 3,
          "--derive": `${(hasard(i, 2) - 0.5) * 220}px`,
          "--tour": `${360 + hasard(i, 3) * 540}deg`,
          "--delai": `${hasard(i, 4) * 0.7}s`,
          "--duree": `${2.2 + hasard(i, 6) * 1.4}s`,
        } as CSSProperties;
        return <span key={i} className="borne-confetti absolute top-0" style={style} />;
      })}
    </div>
  );
}
