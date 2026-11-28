import vercel from '@astrojs/vercel';
import { defineConfig } from 'astro/config';

// Toutes les pages sont générées à la construction. Seule /api/contact s'exécute côté serveur.
export default defineConfig({
  site: 'https://example.com',
  output: 'static',
  adapter: vercel(),
  trailingSlash: 'ignore',
});
