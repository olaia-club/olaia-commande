import type { CSSProperties } from "react";

// Couleurs du site : chocolat, sable, clay, tuiles beiges, doré du Club.
const PLANCHES = [
  { fond: "#4a2616", bande: "#d9b89a" },
  { fond: "#d9b89a", bande: "#4a2616" },
  { fond: "#d5ae52", bande: "#f3eadb" },
  { fond: "#7a5444", bande: "#e6dacb" },
  { fond: "#e6dacb", bande: "#541f09" },
  { fond: "#541f09", bande: "#d5ae52" },
];
const NOMBRE = 30;

// Pseudo-aléatoire fixe : même pluie au rendu serveur et client.
function hasard(i: number, graine: number) {
  const x = Math.sin(i * 12.9898 + graine * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Petite planche de surf vue de dessus : nez arrondi, deux bandes, dérives. */
function Planche({ fond, bande }: { fond: string; bande: string }) {
  return (
    <svg viewBox="0 0 28 72" className="size-full" aria-hidden>
      <path d="M14 1C22 6 26 22 26 38C26 54 22 66 14 71C6 66 2 54 2 38C2 22 6 6 14 1Z" fill={fond} />
      <path d="M4.6 19H23.4C24 21 24.4 23 24.6 25H3.4C3.6 23 4 21 4.6 19Z M3.1 29H24.9L25 31.5H3Z" fill={bande} />
      <path d="M14 34V68" stroke={bande} strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
      <path d="M14 56L17 64H11Z" fill={bande} />
    </svg>
  );
}

/** Pluie de petites planches de surf, une seule fois, à l'arrivée sur l'écran de fin. */
export function Confettis() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {Array.from({ length: NOMBRE }, (_, i) => {
        const taille = 0.8 + hasard(i, 5) * 0.55;
        const style = {
          left: `${hasard(i, 1) * 100}%`,
          width: 24 * taille,
          height: 62 * taille,
          "--derive": `${(hasard(i, 2) - 0.5) * 240}px`,
          "--tour": `${(hasard(i, 3) > 0.5 ? 1 : -1) * (180 + hasard(i, 3) * 360)}deg`,
          "--delai": `${hasard(i, 4) * 0.9}s`,
          "--duree": `${3 + hasard(i, 6) * 1.6}s`,
        } as CSSProperties;
        return (
          <span key={i} className="borne-confetti absolute top-0" style={style}>
            <Planche {...PLANCHES[i % PLANCHES.length]} />
          </span>
        );
      })}
    </div>
  );
}
