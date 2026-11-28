-- Site BLOOM BTP : seule table du projet.
-- Le reste du contenu vit dans des fichiers (src/data).

create table contact_requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('projet', 'question')),
  first_name text not null check (char_length(first_name) between 1 and 80),
  last_name text not null check (char_length(last_name) between 1 and 80),
  email text not null check (char_length(email) <= 254 and email like '%_@_%'),
  phone text check (phone is null or char_length(phone) <= 30),
  company text check (company is null or char_length(company) <= 120),
  job_title text check (job_title is null or char_length(job_title) <= 120),
  activity_slug text,
  requester_status text,
  message text not null check (char_length(message) between 1 and 5000),
  consent_at timestamptz not null,
  source_path text,
  idempotency_key uuid not null,
  -- Empreinte salée de l'adresse IP, pour limiter le débit. L'adresse elle-même n'est jamais stockée.
  ip_hash text not null check (char_length(ip_hash) = 64),
  email_status text not null default 'en_attente'
    check (email_status in ('en_attente', 'envoye', 'echec')),
  handled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint kind_fields check (
    (kind = 'projet' and activity_slug is not null)
    or (kind = 'question' and requester_status is not null)
  )
);

-- Un double envoi du même formulaire ne crée qu'une ligne.
create unique index contact_requests_idempotency_key on contact_requests (idempotency_key);
-- Tri de la boîte de réception.
create index contact_requests_created_at on contact_requests (created_at desc);
-- Limite de débit : demandes d'une même empreinte sur la dernière heure.
create index contact_requests_ip_hash_created_at on contact_requests (ip_hash, created_at desc);
-- Relance des emails en échec.
create index contact_requests_email_status on contact_requests (email_status)
  where email_status <> 'envoye';

-- Aucune politique : ni lecture ni écriture avec la clé publique.
-- Seule la fonction serveur écrit, avec la clé de service.
alter table contact_requests enable row level security;
revoke all on contact_requests from anon, authenticated;
