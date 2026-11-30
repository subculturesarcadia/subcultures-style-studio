import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createApiApp } from './workers/app';
import { createLocalSqliteD1, runMigrations } from './server/sqlite-d1-adapter';

function localApiPlugin(): Plugin {
  return {
    name: 'subcultures-local-api',
    configureServer(server) {
      const dbPath = path.resolve(
        process.cwd(),
        process.env.LOCAL_DB_PATH || './data/local.db',
      );
      runMigrations(dbPath, path.resolve(process.cwd(), './migrations'));
      const db = createLocalSqliteD1(dbPath);

      const apiApp = createApiApp(() => ({
        DB: db,
        PUBLIC_SITE_URL: process.env.PUBLIC_SITE_URL || 'http://localhost:5173',
        STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
        STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || '',
        ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'subcultures-dev-admin',
        SESSION_SIGNING_SECRET:
          process.env.SESSION_SIGNING_SECRET ||
          'subcultures-dev-signing-secret-32chars',
        RESEND_API_KEY: process.env.RESEND_API_KEY || '',
        EMAIL_FROM: process.env.EMAIL_FROM || '',
        ALLOW_DEV_OTP_PREVIEW: 'true',
      }));

      server.middlewares.use(
        async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
          if (!req.url || !req.url.startsWith('/api/')) {
            next();
            return;
          }

          try {
            const host = req.headers.host || 'localhost:5173';
            const fullUrl = `http://${host}${req.url}`;

            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            }
            const body = chunks.length > 0 ? Buffer.concat(chunks) : undefined;

            const headers = new Headers();
            for (const [k, v] of Object.entries(req.headers)) {
              if (Array.isArray(v)) {
                for (const item of v) headers.append(k, item);
              } else if (v !== undefined) {
                headers.set(k, v);
              }
            }

            const webRequest = new Request(fullUrl, {
              method: req.method || 'GET',
              headers,
              body:
                req.method === 'GET' || req.method === 'HEAD'
                  ? undefined
                  : body,
            });

            const webResponse = await apiApp.fetch(webRequest);
            res.statusCode = webResponse.status;

            const setCookies =
              typeof webResponse.headers.getSetCookie === 'function'
                ? webResponse.headers.getSetCookie()
                : [];

            webResponse.headers.forEach((value, key) => {
              if (key.toLowerCase() !== 'set-cookie') {
                res.setHeader(key, value);
              }
            });
            if (setCookies.length > 0) {
              res.setHeader('set-cookie', setCookies);
            }

            const buf = Buffer.from(await webResponse.arrayBuffer());
            res.end(buf);
          } catch (err) {
            console.error('Local API middleware error:', err);
            res.statusCode = 500;
            res.setHeader('content-type', 'application/json');
            res.end(JSON.stringify({ error: 'Internal server error' }));
          }
        },
      );
    },
  };
}

export default defineConfig({
  base: '/subcultures-style-studio/',
  plugins: [react(), localApiPlugin()],
  server: {
    port: 5173,
  },
});
