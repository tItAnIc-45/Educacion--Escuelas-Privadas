import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const siteRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

// En desarrollo la intranet corre sola en el puerto de Vite, pero el sitio del
// colegio vive en la carpeta superior. Este middleware lo publica en «/sitio/»
// para que el botón «Volver al sitio» funcione también con `npm run dev`.
// En la versión publicada (dentro de «intranet-app/») no interviene.
function devSitePreview(): Plugin {
  return {
    name: 'newton-site-preview',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/sitio', (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          next();
          return;
        }
        const rawPath = decodeURIComponent((req.url ?? '/').split('?')[0]);
        const relativePath = rawPath.endsWith('/') ? `${rawPath}index.html` : rawPath;
        const file = path.resolve(siteRoot, `.${relativePath}`);
        if (file !== siteRoot && !file.startsWith(`${siteRoot}${path.sep}`)) {
          res.statusCode = 403;
          res.end('403');
          return;
        }
        fs.readFile(file, (error, data) => {
          if (error) {
            next();
            return;
          }
          res.setHeader('Content-Type', MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream');
          res.end(data);
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), devSitePreview()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
