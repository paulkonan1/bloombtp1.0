-- Messages des clients dans le système interne (/admin/messages). À appliquer après 0001 et 0005.
--
-- Nouveau droit « messages » : lire les demandes du formulaire de contact, les marquer traitées,
-- les supprimer. Donné d'office aux rôles Super administrateur et Administrateur.

alter table contact_requests
  add column provenance text check (provenance is null or char_length(provenance) <= 120);

alter table membres add column messages boolean not null default false;
alter table roles add column messages boolean not null default false;

update roles set messages = true where cle in ('super_admin', 'admin');
update membres set messages = true where role in ('super_admin', 'admin');

create or replace function a_le_droit(droit text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select case droit
      when 'compta_voir' then compta_voir
      when 'compta_saisir' then compta_saisir
      when 'compta_annuler' then compta_annuler
      when 'compta_supprimer' then compta_supprimer
      when 'photos' then photos
      when 'messages' then messages
      when 'utilisateurs' then utilisateurs
      else false
    end
    from membres where user_id = auth.uid() and actif
  ), false)
$$;

-- Lecture, suivi (« traité ») et suppression par les personnes qui ont le droit « messages ».
-- L'écriture des demandes reste réservée au serveur du formulaire (clé de service).
grant select, delete on contact_requests to authenticated;
grant update (handled_at, updated_at) on contact_requests to authenticated;

create policy "lire les messages" on contact_requests
  for select to authenticated using (a_le_droit('messages'));
create policy "suivre les messages" on contact_requests
  for update to authenticated using (a_le_droit('messages')) with check (a_le_droit('messages'));
create policy "supprimer les messages" on contact_requests
  for delete to authenticated using (a_le_droit('messages'));
