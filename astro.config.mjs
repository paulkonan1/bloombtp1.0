import sitemap from '@astrojs/sitemap';
import netlify from '@astrojs/netlify';
import { defineConfig } from 'astro/config';

// Adresse définitive du site : sert aux liens canoniques, au plan du site (sitemap) et aux aperçus de partage.
const SITE = 'https://bloombtp.com';

// Jamais dans le plan du site : le système interne, sa connexion, les API et la page d'erreur.
const PRIVE = /^\/(admin|api|espace-interne|404)(\/|$)/;

// Le site public est généré à la construction. Le système interne (/admin) et les API s'exécutent côté serveur.
export default defineConfig({
  site: SITE,
  output: 'static',
  // Hébergement Netlify : pages publiques statiques, système interne et API en fonctions Netlify.
  adapter: netlify(),
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => !PRIVE.test(new URL(page).pathname),
    }),
  ],
});
