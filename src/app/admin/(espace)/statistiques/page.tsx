import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { Bloc, Chargement, SupabaseAbsent, TitrePage } from "@/components/admin/elements";
import { exigerMembre } from "@/lib/back-office/session";
import { calculer, GRILLE, type Ligne } from "@/lib/stats/calcul";

const PERIODES = [
  { id: "aujourdhui", nom: "Aujourd'hui" },
  { id: "7j", nom: "7 jours" },
  { id: "30j", nom: "30 jours" },
] as const;
type Periode = (typeof PERIODES)[number]["id"];

export default function Statistiques({ searchParams }: PageProps<"/admin/statistiques">) {
  return (
    <>
      <TitrePage
        titre="Statistiques"
        sousTitre="Ce que font les clients sur l'appli iPad : leur parcours, ce qu'ils acceptent ou refusent, et où ils touchent l'écran. Rien de personnel n'est enregistré."
      />
      <Suspense fallback={<Chargement />}>
        <Contenu searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** Minuit à Paris aujourd'hui, en heure du serveur. */
function minuitParis(): Date {
  const maintenant = new Date();
  const paris = new Date(maintenant.toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const ecart = paris.getTime() - new Date(maintenant.toLocaleString("en-US", { timeZone: "UTC" })).getTime();
  const jour = maintenant.toLocaleDateString("en-CA", { timeZone: "Europe/Paris" });
  return new Date(Date.parse(`${jour}T00:00:00Z`) - ecart);
}

/** Après connection() : lu à chaque visite, jamais figé au build. */
function debutPeriode(periode: Periode): Date {
  if (periode === "aujourdhui") return minuitParis();
  return new Date(Date.now() - (periode === "7j" ? 7 : 30) * 86_400_000);
}

const euros = (n: number) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const pourcent = (n: number | null) => (n == null ? "—" : `${Math.round(n * 100)} %`);
const duree = (s: number | null) => (s == null ? "—" : s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, "0")}`);

async function Contenu({ searchParams }: { searchParams: PageProps<"/admin/statistiques">["searchParams"] }) {
  await connection();
  const membre = await exigerMembre();
  if (!membre) return <SupabaseAbsent />;
  const params = await searchParams;
  const periode: Periode = PERIODES.some((p) => p.id === params.periode) ? (params.periode as Periode) : "7j";
  const ecranChoisi = typeof params.ecran === "string" ? params.ecran : null;
  const depuis = debutPeriode(periode);

  // Par pages de 1000 lignes (limite de Supabase), 50 000 au plus.
  const lignes: Ligne[] = [];
  for (let page = 0; page < 50; page++) {
    const { data, error } = await membre.supabase
      .from("evenements")
      .select("visite, type, ecran, cible, x, y, valeur, cree_le")
      .gte("cree_le", depuis.toISOString())
      .order("id")
      .range(page * 1000, page * 1000 + 999);
    if (error) {
      return (
        <Bloc className="max-w-2xl">
          <h2 className="text-lg font-semibold">La table des statistiques n&apos;existe pas encore</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-marron-doux">
            Dans Supabase, ouvrir <strong>SQL Editor</strong>, coller le fichier <code>supabase/migrations/0002_statistiques.sql</code> du dépôt et cliquer sur{" "}
            <strong>Run</strong>. Les statistiques commencent à s&apos;enregistrer tout de suite après.
          </p>
        </Bloc>
      );
    }
    lignes.push(...(data as Ligne[]));
    if (data.length < 1000) break;
  }

  return <Vue s={calculer(lignes, ecranChoisi)} periode={periode} vide={!lignes.length} />;
}

function Vue({ s, periode, vide }: { s: ReturnType<typeof calculer>; periode: Periode; vide: boolean }) {
  const lien = (p: Periode, e: string | null = s.ecran) => `/admin/statistiques?periode=${p}${e ? `&ecran=${encodeURIComponent(e)}` : ""}`;
  const premiere = s.parcours[0]?.visites || 1;

  return (
    <div className="max-w-5xl space-y-5">
      <nav aria-label="Période" className="flex gap-2">
        {PERIODES.map((p) => (
          <Link
            key={p.id}
            href={lien(p.id)}
            aria-current={p.id === periode ? "page" : undefined}
            className={`rounded-xl px-4 py-2 text-[15px] font-medium ${p.id === periode ? "bg-marron text-papier" : "border border-trait hover:bg-sable/70"}`}
          >
            {p.nom}
          </Link>
        ))}
      </nav>

      {vide ? (
        <Bloc>
          <p className="text-[15px] text-marron-doux">Rien d&apos;enregistré sur cette période. Les statistiques arrivent dès que des clients utilisent l&apos;appli iPad.</p>
        </Bloc>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-4">
            {[
              ["Clients", String(s.visites)],
              ["Commandes", String(s.commandes)],
              ["Panier moyen", s.panierMoyen == null ? "—" : euros(s.panierMoyen)],
              ["Temps pour commander", duree(s.dureeMediane)],
            ].map(([nom, valeur]) => (
              <Bloc key={nom}>
                <p className="text-sm font-semibold text-marron-doux">{nom}</p>
                <p className="mt-2 text-3xl font-semibold">{valeur}</p>
              </Bloc>
            ))}
          </div>

          <Bloc>
            <h2 className="text-lg font-semibold">Parcours</h2>
            <p className="mt-1 text-sm text-marron-doux">Combien de clients arrivent à chaque étape. La plus grosse chute montre où ils abandonnent.</p>
            <ul className="mt-4 space-y-2">
              {s.parcours.map((e) => (
                <li key={e.etape} className="grid grid-cols-[180px_1fr_90px] items-center gap-4 text-[15px]">
                  <span>{e.etape}</span>
                  <span className="h-7 overflow-hidden rounded-md bg-sable/60">
                    <span className="block h-full rounded-md bg-marron" style={{ width: `${Math.round((e.visites / premiere) * 100)}%` }} />
                  </span>
                  <span className="text-right font-semibold">
                    {e.visites} <span className="font-normal text-marron-doux">({Math.round((e.visites / premiere) * 100)} %)</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-marron-doux">
              Paniers abandonnés : {s.abandons.nombre} ({euros(s.abandons.euros)}), dont {s.abandons.inactivite} laissés en plan et {s.abandons.recommencer} annulés.
            </p>
          </Bloc>

          <div className="grid gap-5 sm:grid-cols-2">
            <Bloc>
              <h2 className="text-lg font-semibold">Ventes en plus</h2>
              <table className="mt-3 w-full text-[15px]">
                <thead className="text-left text-sm text-marron-doux">
                  <tr>
                    <th className="pb-2 font-medium" />
                    <th className="pb-2 font-medium">Vus</th>
                    <th className="pb-2 font-medium">Acceptés</th>
                    <th className="pb-2 text-right font-medium">Rapporté</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-trait">
                  <tr>
                    <td className="py-2">« Avec ça ? »</td>
                    <td>{s.avecCa.vues}</td>
                    <td>{pourcent(s.avecCa.taux)}</td>
                    <td className="text-right font-semibold">{euros(s.avecCa.euros)}</td>
                  </tr>
                  <tr>
                    <td className="py-2">« Un petit plus » (panier)</td>
                    <td>{s.petitPlus.vues}</td>
                    <td>{pourcent(s.petitPlus.taux)}</td>
                    <td className="text-right font-semibold">{euros(s.petitPlus.euros)}</td>
                  </tr>
                  <tr>
                    <td className="py-2">Montée en gamme</td>
                    <td>{s.montee.vues}</td>
                    <td>{pourcent(s.montee.vues ? s.montee.prises / s.montee.vues : null)}</td>
                    <td className="text-right font-semibold">{euros(s.montee.euros)}</td>
                  </tr>
                </tbody>
              </table>
              <p className="mt-4 text-sm text-marron-doux">
                Club : {s.club.trouves} cartes retrouvées, {s.club.crees} créées, {s.club.sans} « sans le Club ».
              </p>
            </Bloc>
            <Bloc>
              <h2 className="text-lg font-semibold">Produits les plus ajoutés</h2>
              <ol className="mt-3 divide-y divide-trait text-[15px]">
                {s.produits.map((p) => (
                  <li key={p.nom} className="flex justify-between py-1.5">
                    <span>{p.nom}</span>
                    <span className="font-semibold">
                      {p.nombre} <span className="font-normal text-marron-doux">· {euros(p.euros)}</span>
                    </span>
                  </li>
                ))}
              </ol>
              {s.retires.length > 0 && (
                <p className="mt-4 text-sm text-marron-doux">Les plus retirés du panier : {s.retires.map((p) => `${p.nom} (${p.nombre})`).join(", ")}.</p>
              )}
            </Bloc>
          </div>

          <Bloc>
            <h2 className="text-lg font-semibold">Où les clients touchent</h2>
            <p className="mt-1 text-sm text-marron-doux">Plus c&apos;est foncé, plus l&apos;endroit est touché. Une zone foncée sans bouton montre un endroit que les clients croient cliquable.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {s.ecrans.map((e) => (
                <Link
                  key={e.nom}
                  href={lien(periode, e.nom)}
                  className={`rounded-lg px-3 py-1.5 text-sm ${e.nom === s.ecran ? "bg-marron text-papier" : "border border-trait hover:bg-sable/70"}`}
                >
                  {e.nom.replace(/^\/borne\/?/, "").replace(/^$/, "accueil").replace(/^ · /, "accueil · ") || "accueil"} ({e.nombre})
                </Link>
              ))}
            </div>
            {s.ecran && (
              <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_280px]">
                <div
                  className="grid aspect-[4/3] w-full overflow-hidden rounded-xl border border-trait bg-creme"
                  style={{ gridTemplateColumns: `repeat(${GRILLE.colonnes}, 1fr)`, gridTemplateRows: `repeat(${GRILLE.lignes}, 1fr)` }}
                  role="img"
                  aria-label={`Carte des touches : ${s.ecran}`}
                >
                  {s.grille.flatMap((rang, r) =>
                    rang.map((n, c) => (
                      <span key={`${r}-${c}`} style={{ backgroundColor: n ? `rgb(74 38 22 / ${0.12 + 0.88 * (n / (s.maxGrille || 1))})` : undefined }} title={n ? `${n} touche${n > 1 ? "s" : ""}` : undefined} />
                    )),
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-marron-doux">Les plus touchés sur cet écran</p>
                  <ol className="mt-2 divide-y divide-trait text-[15px]">
                    {s.boutons.map((b) => (
                      <li key={b.nom} className="flex justify-between gap-3 py-1.5">
                        <span className="min-w-0 truncate">{b.nom}</span>
                        <span className="font-semibold">{b.nombre}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </Bloc>
        </>
      )}
    </div>
  );
}
