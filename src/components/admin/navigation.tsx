"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LIENS = [
  { href: "/admin", nom: "Accueil" },
  { href: "/admin/produits", nom: "Produits" },
  { href: "/admin/offres", nom: "Offres" },
  { href: "/admin/statistiques", nom: "Statistiques" },
  { href: "/admin/reglages", nom: "Réglages des iPad" },
] as const;

export function Navigation() {
  const chemin = usePathname();
  return (
    <nav aria-label="Back-office" className="flex flex-col gap-1">
      {LIENS.map((l) => {
        const actif = l.href === "/admin" ? chemin === "/admin" : chemin.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={actif ? "page" : undefined}
            className={`rounded-xl px-4 py-2.5 text-[15px] font-medium transition-colors ${actif ? "bg-marron text-papier" : "hover:bg-sable/70"}`}
          >
            {l.nom}
          </Link>
        );
      })}
    </nav>
  );
}
