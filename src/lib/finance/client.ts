// Gestion financière : accès Supabase depuis le navigateur.
// La session vient des cookies posés à la connexion (page /espace-interne, côté serveur).
// La clé « anon » est publique par nature ; la sécurité repose sur la connexion et les règles RLS
// (supabase/migrations/0002_finance.sql). La clé « service_role » n'est jamais utilisée ici.
import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

export type TypeBon = 'entree' | 'sortie';
export type ModePaiement = 'especes' | 'cheque' | 'virement' | 'mobile_money';

export interface Bon {
  id: string;
  type: TypeBon;
  numero: string;
  date_operation: string;
  montant: number;
  tiers: string;
  motif: string;
  categorie: string | null;
  chantier: string | null;
  mode_paiement: ModePaiement;
  reference: string | null;
  statut: 'valide' | 'annule';
  motif_annulation: string | null;
  annule_le: string | null;
  created_at: string;
}

export type SaisieBon = Pick<Bon, 'type' | 'date_operation' | 'montant' | 'tiers' | 'motif' | 'categorie' | 'chantier' | 'mode_paiement' | 'reference'>;

export type { Membre } from '../droits';

const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const cle = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

export const configure = Boolean(url && cle);

let instance: SupabaseClient | null = null;
export function supabase(): SupabaseClient {
  if (!configure) throw new Error('Supabase n’est pas configuré.');
  instance ??= createBrowserClient(url!, cle!, { cookieOptions: { secure: location.protocol === 'https:', sameSite: 'lax', path: '/' } });
  return instance;
}



/** Messages d'erreur Supabase traduits pour l'utilisateur. */
export function messageErreur(e: unknown): string {
  const m = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : String(e);
  if (/Invalid login credentials/i.test(m)) return 'Email ou mot de passe incorrect.';
  if (/Email not confirmed/i.test(m)) return 'Cette adresse email n’a pas encore été confirmée.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'Pas de connexion internet. Réessayez quand vous serez en ligne.';
  if (/row-level security|permission denied/i.test(m)) return 'Votre rôle ne permet pas cette action.';
  if (/JWT expired/i.test(m)) return 'Votre session a expiré. Reconnectez-vous.';
  return m || 'Une erreur inattendue est survenue.';
}

export async function lireBons(du: string, au: string): Promise<Bon[]> {
  const { data, error } = await supabase()
    .from('bons_caisse')
    .select('*')
    .gte('date_operation', du)
    .lte('date_operation', au)
    .order('date_operation', { ascending: true })
    .order('numero', { ascending: true });
  if (error) throw error;
  return data as Bon[];
}

export async function soldeAvant(jour: string): Promise<number> {
  const { data, error } = await supabase().rpc('solde_avant', { jour });
  if (error) throw error;
  const ligne = (data as { entrees: number; sorties: number }[])[0] ?? { entrees: 0, sorties: 0 };
  return Number(ligne.entrees) - Number(ligne.sorties);
}

export async function creerBon(s: SaisieBon): Promise<Bon> {
  // Le numéro est attribué par la base.
  const { data, error } = await supabase().from('bons_caisse').insert({ ...s, numero: 'provisoire' }).select().single();
  if (error) throw error;
  return data as Bon;
}

export async function modifierBon(id: string, s: Omit<SaisieBon, 'type'>): Promise<Bon> {
  const { data, error } = await supabase().from('bons_caisse').update(s).eq('id', id).select().single();
  if (error) throw error;
  return data as Bon;
}

/** Suppression définitive (droit « compta_supprimer ») : le numéro du bon ne sera jamais réattribué. */
export async function supprimerBon(id: string): Promise<void> {
  const { data, error } = await supabase().from('bons_caisse').delete().eq('id', id).select('id');
  if (error) throw error;
  if (!data?.length) throw new Error('Ce bon n’a pas pu être supprimé : votre compte n’a pas ce droit.');
}

export async function annulerBon(id: string, motif: string): Promise<Bon> {
  const { data, error } = await supabase()
    .from('bons_caisse')
    .update({ statut: 'annule', motif_annulation: motif, annule_le: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Bon;
}
