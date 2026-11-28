// Côté serveur uniquement : enregistrement des demandes (Supabase) et emails (Resend).
// Ce fichier lit des secrets. Ne jamais l'importer depuis un composant ou un script de page.
import { createHash } from 'node:crypto';
import type { DemandeContact } from '../../data/types';

const lire = (cle: string): string | undefined => process.env[cle] || (import.meta.env[cle] as string | undefined) || undefined;

export interface Config {
  supabaseUrl: string;
  supabaseCle: string;
  resendCle: string;
  expediteur: string;
  destinataire: string;
  sel: string;
}

/** Renvoie la configuration complète, ou la liste des variables manquantes. */
export function chargerConfig(): { config: Config } | { manquantes: string[] } {
  const noms = {
    supabaseUrl: 'SUPABASE_URL',
    supabaseCle: 'SUPABASE_SERVICE_ROLE_KEY',
    resendCle: 'RESEND_API_KEY',
    expediteur: 'CONTACT_FROM',
    destinataire: 'CONTACT_TO',
    sel: 'IP_HASH_SALT',
  } as const;
  const valeurs = Object.fromEntries(Object.entries(noms).map(([k, v]) => [k, lire(v)]));
  const manquantes = Object.entries(noms).filter(([k]) => !valeurs[k]).map(([, v]) => v);
  if (manquantes.length) return { manquantes };
  return { config: { ...(valeurs as unknown as Config), supabaseUrl: valeurs.supabaseUrl!.replace(/\/$/, '') } };
}

/** L'adresse IP n'est jamais stockée : seulement une empreinte salée, pour limiter le débit. */
export function empreinteIp(ip: string, sel: string): string {
  return createHash('sha256').update(`${sel}:${ip}`).digest('hex');
}

const LIMITE_PAR_HEURE = 5;

function entetes(c: Config, plus: Record<string, string> = {}): Record<string, string> {
  return { apikey: c.supabaseCle, Authorization: `Bearer ${c.supabaseCle}`, 'Content-Type': 'application/json', ...plus };
}

async function exiger(reponse: Response, quoi: string): Promise<Response> {
  if (!reponse.ok) throw new Error(`${quoi} : statut ${reponse.status}`);
  return reponse;
}

export async function debitDepasse(c: Config, ipHash: string): Promise<boolean> {
  const depuis = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const url = `${c.supabaseUrl}/rest/v1/contact_requests?select=id&ip_hash=eq.${ipHash}&created_at=gte.${encodeURIComponent(depuis)}`;
  const reponse = await exiger(await fetch(url, { method: 'HEAD', headers: entetes(c, { Prefer: 'count=exact' }) }), 'Lecture du débit');
  const total = Number((reponse.headers.get('content-range') ?? '').split('/')[1]);
  if (!Number.isFinite(total)) throw new Error('Lecture du débit : décompte illisible');
  return total >= LIMITE_PAR_HEURE;
}

/** Renvoie l'identifiant de la ligne créée, ou null si cette demande avait déjà été enregistrée. */
export async function enregistrer(c: Config, d: DemandeContact, ipHash: string): Promise<string | null> {
  const ligne = {
    kind: d.type,
    first_name: d.prenom,
    last_name: d.nom,
    email: d.email,
    phone: d.telephone ?? null,
    company: d.societe ?? null,
    job_title: d.fonction ?? null,
    activity_slug: d.type === 'projet' ? d.activite : null,
    requester_status: d.type === 'question' ? d.statut : null,
    message: d.message,
    consent_at: new Date().toISOString(),
    source_path: d.origine ?? null,
    idempotency_key: d.cle,
    ip_hash: ipHash,
  };
  const reponse = await exiger(
    await fetch(`${c.supabaseUrl}/rest/v1/contact_requests?on_conflict=idempotency_key&select=id`, {
      method: 'POST',
      headers: entetes(c, { Prefer: 'resolution=ignore-duplicates,return=representation' }),
      body: JSON.stringify(ligne),
    }),
    'Enregistrement',
  );
  const lignes = (await reponse.json()) as { id: string }[];
  return lignes[0]?.id ?? null;
}

export async function noterEmail(c: Config, id: string, statut: 'envoye' | 'echec'): Promise<void> {
  await exiger(
    await fetch(`${c.supabaseUrl}/rest/v1/contact_requests?id=eq.${id}`, {
      method: 'PATCH',
      headers: entetes(c, { Prefer: 'return=minimal' }),
      body: JSON.stringify({ email_status: statut, updated_at: new Date().toISOString() }),
    }),
    'Mise à jour du statut email',
  );
}

async function envoyerEmail(c: Config, message: { to: string; subject: string; text: string; replyTo?: string }): Promise<void> {
  await exiger(
    // RESEND_API_URL ne sert qu'aux tests locaux contre un faux service.
    await fetch(lire('RESEND_API_URL') ?? 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${c.resendCle}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: c.expediteur,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      }),
    }),
    'Envoi de l’email',
  );
}

/** Un saut de ligne dans un objet d'email permettrait d'injecter des en-têtes. */
const uneLigne = (s: string) => s.replace(/[\r\n]+/g, ' ').slice(0, 120);

export async function envoyerEmails(c: Config, d: DemandeContact, nomSite: string, libelleActivite: string): Promise<void> {
  const projet = d.type === 'projet';
  const fiche = [
    `Type : ${projet ? 'demande de projet' : 'question'}`,
    `Nom : ${d.prenom} ${d.nom}`,
    `Email : ${d.email}`,
    `Téléphone : ${d.telephone ?? 'non indiqué'}`,
    `Société : ${d.societe ?? 'non indiquée'}`,
    `Fonction : ${d.fonction ?? 'non indiquée'}`,
    projet ? `Travaux : ${libelleActivite}` : `Statut : ${d.statut}`,
    `Page d’origine : ${d.origine ?? 'non connue'}`,
    '',
    d.message,
  ].join('\n');

  // La notification interne d'abord : c'est elle qui compte. L'adresse du visiteur va en « répondre à ».
  await envoyerEmail(c, {
    to: c.destinataire,
    subject: uneLigne(`${projet ? 'Nouveau projet' : 'Nouvelle question'} : ${d.prenom} ${d.nom}`),
    text: fiche,
    replyTo: d.email,
  });
  await envoyerEmail(c, {
    to: d.email,
    subject: uneLigne(`${nomSite} a bien reçu votre message`),
    text: [
      `Bonjour ${d.prenom},`,
      '',
      'Votre message nous est bien parvenu. Nous vous répondons sous deux jours ouvrés.',
      '',
      'Pour mémoire, voici ce que vous nous avez écrit :',
      '',
      d.message,
      '',
      `L’équipe ${nomSite}`,
    ].join('\n'),
  });
}
