-- Statistiques de l'appli iPad : chaque touche et chaque étape d'une commande.
-- Rien de personnel : pas de téléphone, pas de nom. « visite » est un identifiant
-- tiré au hasard sur l'iPad pour une commande, pour suivre son parcours.
create table if not exists public.evenements (
  id bigint generated always as identity primary key,
  cree_le timestamptz not null default now(),
  visite text not null check (char_length(visite) between 8 and 40),
  type text not null check (char_length(type) <= 30),
  ecran text check (char_length(ecran) <= 80),
  cible text check (char_length(cible) <= 80),
  x real check (x between 0 and 1),
  y real check (y between 0 and 1),
  valeur numeric(10, 2)
);

create index if not exists evenements_cree_le on public.evenements (cree_le);

alter table public.evenements enable row level security;

-- L'iPad (clé publique) peut seulement ajouter ; seule l'équipe peut lire.
drop policy if exists "ipad ajoute" on public.evenements;
create policy "ipad ajoute" on public.evenements for insert to anon with check (true);
drop policy if exists "equipe lit" on public.evenements;
create policy "equipe lit" on public.evenements for select to authenticated using (public.est_equipe());
