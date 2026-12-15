-- Gestion financière interne BLOOM BTP : bons d'entrée et de sortie de caisse.
--
-- Qui peut entrer : seules les personnes inscrites dans « membres » (actif = true).
-- Un compte Supabase sans ligne dans « membres » ne voit rien.
--
-- Ajouter une personne :
--   1. Supabase > Authentication > Users > « Add user » (email + mot de passe).
--   2. SQL Editor :
--      insert into membres (user_id, nom, role)
--      select id, 'Prénom Nom', 'comptable' from auth.users where email = 'adresse@exemple.com';
--
-- Rôles :
--   admin     : tout, y compris annuler un bon.
--   comptable : créer, modifier et annuler des bons.
--   lecteur   : consulter et exporter en PDF.
--
-- Aucun bon n'est jamais supprimé : un bon erroné est annulé, avec son motif.

create table membres (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nom text not null check (char_length(nom) between 1 and 120),
  role text not null default 'lecteur' check (role in ('admin', 'comptable', 'lecteur')),
  actif boolean not null default true,
  created_at timestamptz not null default now()
);

create table bons_caisse (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('entree', 'sortie')),
  -- BE-2026-0001 (entrée) ou BS-2026-0001 (sortie). Attribué par le déclencheur ci-dessous.
  numero text not null unique,
  date_operation date not null,
  -- Francs CFA : pas de centimes.
  montant bigint not null check (montant > 0 and montant < 1000000000000),
  -- Sortie : bénéficiaire. Entrée : personne ou client qui remet l'argent.
  tiers text not null check (char_length(tiers) between 1 and 160),
  motif text not null check (char_length(motif) between 1 and 500),
  categorie text check (categorie is null or char_length(categorie) <= 80),
  chantier text check (chantier is null or char_length(chantier) <= 120),
  mode_paiement text not null default 'especes'
    check (mode_paiement in ('especes', 'cheque', 'virement', 'mobile_money')),
  reference text check (reference is null or char_length(reference) <= 120),
  statut text not null default 'valide' check (statut in ('valide', 'annule')),
  motif_annulation text check (motif_annulation is null or char_length(motif_annulation) <= 500),
  annule_le timestamptz,
  annule_par uuid references auth.users (id),
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  updated_by uuid references auth.users (id),
  updated_at timestamptz not null default now(),
  constraint annulation_complete check (
    (statut = 'valide' and annule_le is null and motif_annulation is null)
    or (statut = 'annule' and annule_le is not null and motif_annulation is not null)
  )
);

create index bons_caisse_date on bons_caisse (date_operation desc, numero desc);

-- Dernier numéro attribué, par type et par année. Lu et écrit uniquement par le déclencheur.
create table compteurs_bons (
  type text not null,
  annee int not null,
  dernier int not null,
  primary key (type, annee)
);

-- Fonctions d'appartenance : security definer pour lire « membres » sans boucle de RLS.
create function membre_role() returns text
language sql stable security definer set search_path = public as $$
  select role from membres where user_id = auth.uid() and actif
$$;

create function peut_ecrire() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(membre_role() in ('admin', 'comptable'), false)
$$;

-- Numérotation à l'insertion, sans trou ni doublon même avec deux saisies simultanées.
create function numeroter_bon() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  annee int := extract(year from new.date_operation);
  n int;
begin
  insert into compteurs_bons as c (type, annee, dernier) values (new.type, annee, 1)
  on conflict (type, annee) do update set dernier = c.dernier + 1
  returning dernier into n;
  new.numero := (case new.type when 'entree' then 'BE' else 'BS' end) || '-' || annee || '-' || lpad(n::text, 4, '0');
  new.created_by := auth.uid();
  new.created_at := now();
  new.updated_at := now();
  new.statut := 'valide';
  new.annule_le := null;
  new.annule_par := null;
  new.motif_annulation := null;
  return new;
end $$;

create trigger bons_caisse_numero before insert on bons_caisse
for each row execute function numeroter_bon();

-- Modification : le numéro, le type, l'auteur et l'année ne changent jamais ; un bon annulé est figé.
create function proteger_bon() returns trigger
language plpgsql set search_path = public as $$
begin
  if old.statut = 'annule' then
    raise exception 'Ce bon est annulé : il ne peut plus être modifié.';
  end if;
  if new.numero <> old.numero or new.type <> old.type
     or new.created_by <> old.created_by or new.created_at <> old.created_at then
    raise exception 'Le numéro, le type et l''auteur d''un bon ne peuvent pas être modifiés.';
  end if;
  if extract(year from new.date_operation) <> extract(year from old.date_operation) then
    raise exception 'La date d''un bon doit rester dans la même année que son numéro.';
  end if;
  if new.statut = 'annule' then
    new.annule_le := now();
    new.annule_par := auth.uid();
  end if;
  new.updated_by := auth.uid();
  new.updated_at := now();
  return new;
end $$;

create trigger bons_caisse_protection before update on bons_caisse
for each row execute function proteger_bon();

-- Totaux validés avant une date : sert au solde reporté en tête de période.
create function solde_avant(jour date)
returns table (entrees bigint, sorties bigint)
language sql stable security invoker set search_path = public as $$
  select
    coalesce(sum(montant) filter (where type = 'entree'), 0)::bigint,
    coalesce(sum(montant) filter (where type = 'sortie'), 0)::bigint
  from bons_caisse
  where statut = 'valide' and date_operation < jour
$$;

-- Sécurité des lignes.
alter table membres enable row level security;
alter table bons_caisse enable row level security;
alter table compteurs_bons enable row level security;

revoke all on membres, bons_caisse, compteurs_bons from anon;
revoke all on compteurs_bons from authenticated;
revoke all on membres from authenticated;
grant select on membres to authenticated;
revoke all on bons_caisse from authenticated;
grant select, insert, update on bons_caisse to authenticated;

create policy "chacun voit sa fiche, l'admin voit tout" on membres
  for select to authenticated
  using (user_id = auth.uid() or membre_role() = 'admin');

create policy "les membres lisent les bons" on bons_caisse
  for select to authenticated
  using (membre_role() is not null);

create policy "admin et comptable créent des bons" on bons_caisse
  for insert to authenticated
  with check (peut_ecrire());

create policy "admin et comptable modifient des bons" on bons_caisse
  for update to authenticated
  using (peut_ecrire())
  with check (peut_ecrire());

revoke execute on function membre_role(), peut_ecrire(), numeroter_bon(), proteger_bon(), solde_avant(date) from public, anon;
grant execute on function membre_role(), peut_ecrire(), solde_avant(date) to authenticated;
