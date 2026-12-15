-- Photos du site public, gérées en ligne depuis /admin/photos (administrateurs seulement).
-- À appliquer après 0002_finance.sql (utilise membre_role()).
--
-- Les fichiers sont dans le bucket Storage « photos-site » (lecture publique : ce sont les photos
-- affichées sur le site). La liste des photos par emplacement est dans la table photos_site,
-- lue à la construction du site.

create table photos_site (
  id uuid primary key default gen_random_uuid(),
  -- Clé d'emplacement, par exemple « accueil:fond » ou « realisation:xxx:galerie ».
  emplacement text not null check (char_length(emplacement) between 1 and 160),
  -- Chemin du fichier dans le bucket « photos-site ».
  chemin text not null unique check (chemin ~ '^[a-z0-9-]+\.webp$'),
  -- Adresse publique du fichier.
  src text not null check (char_length(src) <= 500),
  -- Description lue aux personnes malvoyantes.
  alt text not null check (char_length(alt) between 5 and 200),
  ordre int not null default 0,
  created_by uuid default auth.uid() references auth.users (id),
  created_at timestamptz not null default now()
);

create index photos_site_emplacement on photos_site (emplacement, ordre);

alter table photos_site enable row level security;
revoke all on photos_site from anon, authenticated;
grant select on photos_site to anon, authenticated;
grant insert, update, delete on photos_site to authenticated;

create policy "tout le monde voit les photos du site" on photos_site
  for select to anon, authenticated using (true);
create policy "l'admin ajoute des photos" on photos_site
  for insert to authenticated with check (membre_role() = 'admin');
create policy "l'admin modifie les photos" on photos_site
  for update to authenticated using (membre_role() = 'admin') with check (membre_role() = 'admin');
create policy "l'admin retire des photos" on photos_site
  for delete to authenticated using (membre_role() = 'admin');

-- Stockage des fichiers : WebP uniquement (converti par le serveur), 5 Mo maximum.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos-site', 'photos-site', true, 5242880, array['image/webp'])
on conflict (id) do nothing;

create policy "l'admin dépose des photos du site" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos-site' and public.membre_role() = 'admin');
create policy "l'admin lit les photos du site" on storage.objects
  for select to authenticated using (bucket_id = 'photos-site' and public.membre_role() = 'admin');
create policy "l'admin efface des photos du site" on storage.objects
  for delete to authenticated using (bucket_id = 'photos-site' and public.membre_role() = 'admin');
