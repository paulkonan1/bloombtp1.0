-- Droits par personne. À appliquer après 0002_finance.sql et 0003_photos_site.sql.
--
-- Chaque membre a des droits à cocher, gérés depuis /admin/utilisateurs par une personne qui a
-- le droit « utilisateurs ». Le rôle n'est plus qu'un modèle de départ (super_admin, admin,
-- comptable, lecteur) ou « personnalise » quand les cases ont été ajustées.
-- Les administrateurs existants deviennent super administrateurs.

alter table membres drop constraint if exists membres_role_check;
alter table membres add constraint membres_role_check
  check (role in ('super_admin', 'admin', 'comptable', 'lecteur', 'personnalise'));

alter table membres
  add column email text,
  add column compta_voir boolean not null default true,       -- voir la comptabilité, exporter en PDF
  add column compta_saisir boolean not null default false,    -- créer et modifier des bons
  add column compta_annuler boolean not null default false,   -- annuler des bons
  add column compta_supprimer boolean not null default false, -- supprimer définitivement des bons
  add column photos boolean not null default false,           -- gérer les photos du site
  add column utilisateurs boolean not null default false,     -- gérer les utilisateurs et leurs droits
  add column updated_at timestamptz not null default now();

update membres m set email = u.email from auth.users u where u.id = m.user_id;

update membres set
  compta_saisir = role in ('admin', 'comptable'),
  compta_annuler = role in ('admin', 'comptable'),
  photos = role = 'admin';

update membres set
  role = 'super_admin',
  compta_voir = true, compta_saisir = true, compta_annuler = true,
  compta_supprimer = true, photos = true, utilisateurs = true
where role = 'admin';

-- Le droit d'une personne connectée et active. security definer : lit « membres » sans boucle de RLS.
create function a_le_droit(droit text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select case droit
      when 'compta_voir' then compta_voir
      when 'compta_saisir' then compta_saisir
      when 'compta_annuler' then compta_annuler
      when 'compta_supprimer' then compta_supprimer
      when 'photos' then photos
      when 'utilisateurs' then utilisateurs
      else false
    end
    from membres where user_id = auth.uid() and actif
  ), false)
$$;

revoke execute on function a_le_droit(text) from public, anon;
grant execute on function a_le_droit(text) to authenticated;

-- Membres : chacun voit sa fiche ; la gestion passe par le serveur (clé de service).
drop policy "chacun voit sa fiche, l'admin voit tout" on membres;
create policy "chacun voit sa fiche, le gestionnaire voit tout" on membres
  for select to authenticated
  using (user_id = auth.uid() or a_le_droit('utilisateurs'));

-- Bons de caisse.
drop policy "les membres lisent les bons" on bons_caisse;
drop policy "admin et comptable créent des bons" on bons_caisse;
drop policy "admin et comptable modifient des bons" on bons_caisse;

create policy "lire les bons" on bons_caisse
  for select to authenticated using (a_le_droit('compta_voir'));
create policy "créer des bons" on bons_caisse
  for insert to authenticated with check (a_le_droit('compta_saisir'));
-- Modifier ou annuler : le déclencheur ci-dessous vérifie lequel des deux droits s'applique.
create policy "modifier ou annuler des bons" on bons_caisse
  for update to authenticated
  using (a_le_droit('compta_saisir') or a_le_droit('compta_annuler'))
  with check (a_le_droit('compta_saisir') or a_le_droit('compta_annuler'));
create policy "supprimer des bons" on bons_caisse
  for delete to authenticated using (a_le_droit('compta_supprimer'));

grant delete on bons_caisse to authenticated;

create or replace function proteger_bon() returns trigger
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
    if not a_le_droit('compta_annuler') then
      raise exception 'Vous n''avez pas le droit d''annuler des bons.';
    end if;
    -- Une annulation ne change rien d'autre que le statut et son motif.
    if (new.date_operation, new.montant, new.tiers, new.motif, new.categorie, new.chantier, new.mode_paiement, new.reference)
       is distinct from
       (old.date_operation, old.montant, old.tiers, old.motif, old.categorie, old.chantier, old.mode_paiement, old.reference) then
      raise exception 'Une annulation ne peut pas modifier le contenu du bon.';
    end if;
    new.annule_le := now();
    new.annule_par := auth.uid();
  elsif not a_le_droit('compta_saisir') then
    raise exception 'Vous n''avez pas le droit de modifier des bons.';
  end if;
  new.updated_by := auth.uid();
  new.updated_at := now();
  return new;
end $$;

-- Photos du site.
drop policy "l'admin ajoute des photos" on photos_site;
drop policy "l'admin modifie les photos" on photos_site;
drop policy "l'admin retire des photos" on photos_site;
create policy "ajouter des photos" on photos_site
  for insert to authenticated with check (a_le_droit('photos'));
create policy "modifier des photos" on photos_site
  for update to authenticated using (a_le_droit('photos')) with check (a_le_droit('photos'));
create policy "retirer des photos" on photos_site
  for delete to authenticated using (a_le_droit('photos'));

drop policy "l'admin dépose des photos du site" on storage.objects;
drop policy "l'admin lit les photos du site" on storage.objects;
drop policy "l'admin efface des photos du site" on storage.objects;
create policy "déposer des photos du site" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos-site' and public.a_le_droit('photos'));
create policy "lire les photos du site" on storage.objects
  for select to authenticated using (bucket_id = 'photos-site' and public.a_le_droit('photos'));
create policy "effacer des photos du site" on storage.objects
  for delete to authenticated using (bucket_id = 'photos-site' and public.a_le_droit('photos'));
