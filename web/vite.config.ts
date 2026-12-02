import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Connect, type Plugin } from 'vite';

// Sans slash final, Vite servirait l'application React au lieu de legacy/index.html
function redirigerLegacy(): Plugin {
  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    const [chemin, requete] = (req.url ?? '').split('?');
    if (chemin !== '/legacy') return next();

    res.statusCode = 301;
    res.setHeader('Location', `/legacy/${requete ? `?${requete}` : ''}`);
    res.end();
  };

  return {
    name: 'rediriger-legacy',
    configureServer: (server) => {
      server.middlewares.use(middleware);
    },
    configurePreviewServer: (server) => {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  plugins: [react(), redirigerLegacy()],

  build: {
    rollupOptions: {
      // Deux pages : la nouvelle application et l'ancienne page, servie sur /legacy
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        legacy: resolve(import.meta.dirname, 'legacy/index.html'),
      },
    },
  },

  server: {
    host: true,

    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
