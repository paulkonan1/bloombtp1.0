-- Rôles créés par le super administrateur. À appliquer après 0004_droits.sql.
--
-- Un rôle est un nom et un ensemble de droits. Les rôles « système » (super_admin, admin, comptable,
-- lecteur, personnalise) ne se modifient pas et ne se suppriment pas ; les autres se gèrent depuis
-- /admin/utilisateurs. Modifier un rôle met à jour les droits de toutes les personnes qui l'ont.
-- « personnalise » désigne une personne dont les cases ont été ajustées à la main.
-- Toutes les écritures passent par le serveur (clé de service) : aucune politique d'écriture ici.

create table roles (
  cle text primary key check (cle ~ '^[a-z0-9_]{2,40}$'),
  nom text not null unique check (char_length(nom) between 2 and 60),
  systeme boolean not null default false,
  compta_voir boolean not null default false,
  compta_saisir boolean not null default false,
  compta_annuler boolean not null default false,
  compta_supprimer boolean not null default false,
  photos boolean not null default false,
  utilisateurs boolean not null default false,
  created_at timestamptz not null default now()
);

insert into roles (cle, nom, systeme, compta_voir, compta_saisir, compta_annuler, compta_supprimer, photos, utilisateurs) values
  ('super_admin', 'Super administrateur', true, true, true, true, true, true, true),
  ('admin', 'Administrateur', true, true, true, true, false, true, false),
  ('comptable', 'Comptable', true, true, true, true, false, false, false),
  ('lecteur', 'Lecture seule', true, true, false, false, false, false, false),
  ('personnalise', 'Droits personnalisés', true, false, false, false, false, false, false);

alter table membres drop constraint if exists membres_role_check;
alter table membres add constraint membres_role_fk foreign key (role) references roles (cle) on update cascade;

alter table roles enable row level security;
revoke all on roles from anon, authenticated;
grant select on roles to authenticated;
-- Les noms de rôles ne sont pas sensibles : chaque membre lit le nom du sien.
create policy "les membres lisent les rôles" on roles
  for select to authenticated using (true);
