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
  const valeurs: Record<string, string | undefined> = Object.fromEntries(Object.entries(noms).map(([k, v]) => [k, lire(v)]));
  // Même projet Supabase que le système interne : l'adresse publique suffit.
  valeurs.supabaseUrl ??= lire('PUBLIC_SUPABASE_URL');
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
    provenance: d.provenance ?? null,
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

async function envoyerEmail(c: Config, message: { to: string; subject: string; text: string; html: string; replyTo?: string }): Promise<void> {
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
        html: message.html,
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
      }),
    }),
    'Envoi de l’email',
  );
}

/** Un saut de ligne dans un objet d'email permettrait d'injecter des en-têtes. */
const uneLigne = (s: string) => s.replace(/[\r\n]+/g, ' ').slice(0, 140);

/** Tout ce qui vient du visiteur est échappé avant d'entrer dans le HTML. */
const h = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const paragraphes = (s: string) => h(s).replace(/\r?\n/g, '<br>');

const SITE = 'https://bloombtp.com';
const ENCRE = '#161b31';
const ACCENT = '#17407e';
const CLAIR = '#1fa7e5';

export interface Entreprise {
  nom: string;
  slogan: string;
  email: string;
  telephones: string[];
  adresse: string[];
}

/** Gabarit commun : bandeau de marque, contenu, pied avec coordonnées. Tableaux et styles en ligne (Gmail, Outlook). */
function gabarit(e: Entreprise, titre: string, contenu: string, apercu: string): string {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${h(titre)}</title></head>
<body style="margin:0;padding:0;background:#f2f5f9;font-family:Arial,Helvetica,sans-serif;color:${ENCRE};">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${h(apercu)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f5f9;padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border-collapse:collapse;">
<tr><td style="background:${ENCRE};padding:20px 28px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td style="vertical-align:middle;"><img src="${SITE}/marque/logo-480.png" width="46" height="48" alt="" style="display:block;background:#ffffff;border-radius:2px;"></td>
    <td style="vertical-align:middle;padding-left:14px;">
      <div style="color:#ffffff;font-size:20px;font-weight:bold;letter-spacing:.5px;">${h(e.nom)}</div>
      <div style="color:#b9c3d3;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;">${h(e.slogan)}</div>
    </td>
  </tr></table>
</td></tr>
<tr><td style="height:4px;background:${CLAIR};line-height:4px;font-size:0;">&nbsp;</td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6;">${contenu}</td></tr>
<tr><td style="padding:18px 28px;background:#f2f5f9;color:#59626c;font-size:12px;line-height:1.6;">
  <strong style="color:${ENCRE};">${h(e.nom)}</strong> · ${h(e.adresse.join(', '))}<br>
  ${e.telephones.map(h).join(' · ')} · <a href="mailto:${h(e.email)}" style="color:${ACCENT};">${h(e.email)}</a> · <a href="${SITE}" style="color:${ACCENT};">bloombtp.com</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

const ligneFiche = (libelle: string, valeur: string) =>
  `<tr><td style="padding:7px 12px 7px 0;color:#59626c;font-size:13px;white-space:nowrap;vertical-align:top;">${h(libelle)}</td><td style="padding:7px 0;font-size:15px;vertical-align:top;">${valeur}</td></tr>`;

/** Date et heure à Abidjan, lisibles. */
const quand = () => new Date().toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Africa/Abidjan' });

export async function envoyerEmails(c: Config, d: DemandeContact, e: Entreprise, libelleActivite: string, id: string): Promise<void> {
  const projet = d.type === 'projet';
  const reference = id.slice(0, 8).toUpperCase();
  const nomComplet = `${d.prenom} ${d.nom}`;
  const formulaire = projet ? 'Formulaire « Décrire mon projet »' : 'Formulaire « Poser une question »';
  const pageOrigine = d.origine ? `${SITE}${d.origine}` : null;
  const provenance = d.provenance ?? 'Inconnue';
  const date = quand();
  const objetDemande = projet ? libelleActivite : d.statut ?? 'question';

  // ——— Notification interne : c'est elle qui compte. L'adresse du visiteur va en « répondre à ».
  const tel = d.telephone ? d.telephone.replace(/[^\d+]/g, '') : '';
  const contenuInterne = `
    <p style="margin:0 0 6px;color:${ACCENT};font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">${projet ? 'Nouvelle demande de projet' : 'Nouvelle question'} · Réf. ${reference}</p>
    <h1 style="margin:0 0 18px;font-size:22px;line-height:1.3;">${h(nomComplet)}${d.societe ? ` <span style="color:#59626c;font-weight:normal;">· ${h(d.societe)}</span>` : ''}</h1>
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">
      ${ligneFiche('Email', `<a href="mailto:${h(d.email)}" style="color:${ACCENT};">${h(d.email)}</a>`)}
      ${ligneFiche('Téléphone', d.telephone ? `<a href="tel:${h(tel)}" style="color:${ACCENT};">${h(d.telephone)}</a> · <a href="https://wa.me/${h(tel.replace(/^\+/, ''))}" style="color:${ACCENT};">WhatsApp</a>` : 'non indiqué')}
      ${d.fonction ? ligneFiche('Fonction', h(d.fonction)) : ''}
      ${ligneFiche(projet ? 'Travaux' : 'Situation', `<strong>${h(objetDemande)}</strong>`)}
    </table>
    <div style="margin:20px 0;padding:16px 18px;background:#f2f5f9;border-left:4px solid ${ACCENT};white-space:normal;">${paragraphes(d.message)}</div>
    <p style="margin:0 0 6px;color:${ACCENT};font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">Provenance</p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;border-top:1px solid #dbe2ea;">
      ${ligneFiche('Arrivé sur le site par', `<strong>${h(provenance)}</strong>`)}
      ${ligneFiche('Page consultée', pageOrigine ? `<a href="${h(pageOrigine)}" style="color:${ACCENT};">${h(d.origine!)}</a>` : 'non connue')}
      ${ligneFiche('Formulaire', h(formulaire))}
      ${ligneFiche('Reçu le', h(date))}
    </table>
    <p style="margin:22px 0 0;"><a href="mailto:${h(d.email)}?subject=${encodeURIComponent(`Votre demande à ${e.nom} (réf. ${reference})`)}" style="display:inline-block;padding:12px 22px;background:${ACCENT};color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;letter-spacing:.5px;">Répondre à ${h(d.prenom)}</a></p>`;

  const texteInterne = [
    `${projet ? 'NOUVELLE DEMANDE DE PROJET' : 'NOUVELLE QUESTION'} · Réf. ${reference}`,
    '',
    `Nom : ${nomComplet}`,
    `Email : ${d.email}`,
    `Téléphone : ${d.telephone ?? 'non indiqué'}`,
    `Société : ${d.societe ?? 'non indiquée'}`,
    `Fonction : ${d.fonction ?? 'non indiquée'}`,
    projet ? `Travaux : ${libelleActivite}` : `Situation : ${d.statut}`,
    '',
    d.message,
    '',
    'PROVENANCE',
    `Arrivé sur le site par : ${provenance}`,
    `Page consultée : ${pageOrigine ?? 'non connue'}`,
    `Formulaire : ${formulaire}`,
    `Reçu le : ${date}`,
  ].join('\n');

  await envoyerEmail(c, {
    to: c.destinataire,
    subject: uneLigne(`${projet ? 'Nouveau projet' : 'Nouvelle question'} · ${objetDemande} · ${nomComplet}${d.societe ? ` (${d.societe})` : ''}`),
    text: texteInterne,
    html: gabarit(e, `Demande de ${nomComplet}`, contenuInterne, `${provenance} · ${d.message.slice(0, 90)}`),
    replyTo: d.email,
  });

  // ——— Accusé de réception au visiteur : un plus. S'il échoue, la demande est quand même arrivée chez nous.
  const contenuClient = `
    <h1 style="margin:0 0 16px;font-size:22px;">Bonjour ${h(d.prenom)},</h1>
    <p style="margin:0 0 14px;">Merci de nous avoir écrit. Votre ${projet ? 'demande de projet' : 'question'} est bien arrivée chez ${h(e.nom)}
      sous la référence <strong>${reference}</strong>.</p>
    <p style="margin:0 0 14px;">Un membre de notre équipe vous répond <strong>sous deux jours ouvrés</strong>${d.telephone ? ', par email ou au numéro que vous nous avez indiqué' : ''}.</p>
    <p style="margin:22px 0 6px;color:${ACCENT};font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">Votre message</p>
    <div style="margin:0 0 20px;padding:16px 18px;background:#f2f5f9;border-left:4px solid ${CLAIR};">${paragraphes(d.message)}</div>
    <p style="margin:0 0 14px;">Une précision à ajouter ? Répondez simplement à cet email, ou appelez-nous au <strong>${h(e.telephones[0] ?? '')}</strong>.</p>
    <p style="margin:24px 0 0;">Bien cordialement,<br><strong>L’équipe ${h(e.nom)}</strong></p>`;
  const texteClient = [
    `Bonjour ${d.prenom},`,
    '',
    `Merci de nous avoir écrit. Votre ${projet ? 'demande de projet' : 'question'} est bien arrivée chez ${e.nom} sous la référence ${reference}.`,
    'Un membre de notre équipe vous répond sous deux jours ouvrés.',
    '',
    'Votre message :',
    d.message,
    '',
    `Une précision à ajouter ? Répondez à cet email, ou appelez-nous au ${e.telephones[0] ?? ''}.`,
    '',
    'Bien cordialement,',
    `L’équipe ${e.nom}`,
    '',
    `${e.nom} · ${e.adresse.join(', ')} · ${e.telephones.join(' · ')} · ${e.email}`,
  ].join('\n');
  try {
    await envoyerEmail(c, {
      to: d.email,
      subject: uneLigne(`${e.nom} a bien reçu votre ${projet ? 'demande' : 'question'} (réf. ${reference})`),
      text: texteClient,
      html: gabarit(e, `${e.nom} a bien reçu votre message`, contenuClient, 'Nous vous répondons sous deux jours ouvrés.'),
      // Une réponse du client à cet accusé arrive dans la même boîte que les demandes.
      replyTo: c.destinataire,
    });
  } catch (x) {
    console.warn('[contact] Accusé de réception non envoyé :', x instanceof Error ? x.message : 'erreur inconnue');
  }
}
