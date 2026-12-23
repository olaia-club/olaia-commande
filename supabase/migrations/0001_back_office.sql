-- Back-office Olaía : équipe, fiches produit (allergènes, mise en avant), offres, réglages des iPad.
-- À coller une fois dans Supabase > SQL Editor > New query, puis « Run ».
-- La carte, les prix et les ruptures restent dans Zelty : rien de tout ça n'est copié ici.

-- Équipe : seuls ces comptes peuvent modifier le back-office.
create table if not exists public.equipe (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  ajoute_le timestamptz not null default now()
);

create or replace function public.est_equipe()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.equipe where user_id = auth.uid());
$$;

-- Fiche d'un produit Zelty (clé : identifiant du plat dans Zelty).
-- allergenes null = pas encore renseigné ; tableau vide = aucun des 14 allergènes.
create table if not exists public.fiches_produit (
  plat_id text primary key,
  allergenes text[] check (allergenes <@ array[
    'gluten','crustaces','oeufs','poissons','arachides','soja','lait',
    'fruits_a_coque','celeri','moutarde','sesame','sulfites','lupin','mollusques'
  ]::text[]),
  mis_en_avant boolean not null default false,
  maj_le timestamptz not null default now(),
  maj_par uuid references auth.users (id) on delete set null
);

-- Offres du moment, affichées à l'accueil de l'iPad (texte seulement : une remise se fait dans Zelty).
create table if not exists public.offres (
  id uuid primary key default gen_random_uuid(),
  titre text not null check (char_length(titre) between 1 and 60),
  texte text check (char_length(texte) <= 140),
  debut date,
  fin date,
  active boolean not null default true,
  cree_le timestamptz not null default now(),
  check (debut is null or fin is null or debut <= fin)
);

-- Réglages communs à tous les iPad (une seule ligne).
create table if not exists public.reglages_ipad (
  id smallint primary key default 1 check (id = 1),
  son boolean not null default true,
  video_accueil text check (video_accueil is null or video_accueil ~ '^https://'),
  veille_secondes smallint not null default 75 check (veille_secondes between 30 and 600),
  maj_le timestamptz not null default now()
);
insert into public.reglages_ipad (id) values (1) on conflict (id) do nothing;

-- Accès : l'iPad (clé publique) lit, seule l'équipe écrit.
alter table public.equipe enable row level security;
alter table public.fiches_produit enable row level security;
alter table public.offres enable row level security;
alter table public.reglages_ipad enable row level security;

drop policy if exists "equipe se voit" on public.equipe;
create policy "equipe se voit" on public.equipe for select to authenticated using (public.est_equipe());

drop policy if exists "fiches lisibles" on public.fiches_produit;
create policy "fiches lisibles" on public.fiches_produit for select to anon, authenticated using (true);
drop policy if exists "fiches equipe" on public.fiches_produit;
create policy "fiches equipe" on public.fiches_produit for all to authenticated using (public.est_equipe()) with check (public.est_equipe());

drop policy if exists "offres actives lisibles" on public.offres;
create policy "offres actives lisibles" on public.offres for select to anon using (active);
drop policy if exists "offres equipe" on public.offres;
create policy "offres equipe" on public.offres for all to authenticated using (public.est_equipe()) with check (public.est_equipe());

drop policy if exists "reglages lisibles" on public.reglages_ipad;
create policy "reglages lisibles" on public.reglages_ipad for select to anon, authenticated using (true);
drop policy if exists "reglages equipe" on public.reglages_ipad;
create policy "reglages equipe" on public.reglages_ipad for update to authenticated using (public.est_equipe()) with check (public.est_equipe());

-- Premier membre de l'équipe : crée d'abord le compte dans Authentication > Users > Add user,
-- puis remplace l'adresse ci-dessous et lance ces deux lignes.
-- insert into public.equipe (user_id, email)
--   select id, email from auth.users where email = 'adresse@exemple.fr';
