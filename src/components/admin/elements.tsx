import type { ReactNode } from "react";

/** Titre de page : Newsreader, seule exception à DM Sans dans le back-office. */
export function TitrePage({ titre, sousTitre }: { titre: string; sousTitre?: ReactNode }) {
  return (
    <header className="mb-8">
      <h1 className="font-serif text-4xl leading-tight">{titre}</h1>
      {sousTitre && <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-marron-doux">{sousTitre}</p>}
    </header>
  );
}

export function Bloc({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-trait bg-papier p-6 ${className}`}>{children}</section>;
}

export function Chargement() {
  return <p className="text-[15px] text-marron-doux">Chargement…</p>;
}

/** Supabase pas branché : on le dit, avec ce qu'il faut faire, au lieu d'afficher un faux back-office. */
export function SupabaseAbsent() {
  return (
    <Bloc className="max-w-2xl">
      <h2 className="text-lg font-semibold">Le back-office attend sa base de données</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-marron-doux">
        Rien n&apos;est enregistré tant que Supabase n&apos;est pas branché. Trois étapes, à faire une fois :
      </p>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed">
        <li>
          Dans Supabase (projet olaia-commande), ouvrir <strong>SQL Editor</strong>, coller le fichier <code>supabase/migrations/0001_back_office.sql</code> du dépôt et cliquer sur <strong>Run</strong>.
        </li>
        <li>
          Dans Vercel (projet olaia-commande), <strong>Settings &gt; Environment Variables</strong> : ajouter <code>NEXT_PUBLIC_SUPABASE_URL</code> et <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> (Supabase &gt; Project Settings &gt; API), puis redéployer.
        </li>
        <li>
          Dans Supabase, <strong>Authentication &gt; Users &gt; Add user</strong> pour chaque personne de l&apos;équipe, puis l&apos;ajouter à l&apos;équipe avec la ligne en bas du fichier SQL.
        </li>
      </ol>
    </Bloc>
  );
}
