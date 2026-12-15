declare namespace App {
  interface Locals {
    /** Client Supabase de la requête, avec la session de la personne (pages internes uniquement). */
    supabase?: import('@supabase/supabase-js').SupabaseClient;
    /** Membre connecté. Toujours défini sur /admin et /api/interne (le middleware refuse sinon). */
    membre?: import('./lib/finance/client').Membre | null;
  }
}
