import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createApiApp } from '../workers/app';
import { createLocalSqliteD1, runMigrations } from './sqlite-d1-adapter';

function loadDotEnv(envPath: string): void {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf-8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadDotEnv(path.resolve(process.cwd(), '.env'));

const dbPath = path.resolve(
  process.cwd(),
  process.env.LOCAL_DB_PATH || './data/local.db',
);
const migrationsDir = path.resolve(process.cwd(), './migrations');
runMigrations(dbPath, migrationsDir);

const db = createLocalSqliteD1(dbPath);

const app = createApiApp(() => ({
  DB: db,
  PUBLIC_SITE_URL: process.env.PUBLIC_SITE_URL || 'http://localhost:5173',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'subcultures-dev-admin',
  SESSION_SIGNING_SECRET:
    process.env.SESSION_SIGNING_SECRET || 'subcultures-dev-signing-secret-32chars',
  RESEND_API_KEY: process.env.RESEND_API_KEY || '',
  EMAIL_FROM: process.env.EMAIL_FROM || '',
  ALLOW_DEV_OTP_PREVIEW: 'true',
}));

const PORT = Number(process.env.API_PORT || 8787);

const server = http.createServer(async (req, res) => {
  try {
    const protocol = 'http';
    const host = req.headers.host || `localhost:${PORT}`;
    const url = `${protocol}://${host}${req.url || '/'}`;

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

    const webRequest = new Request(url, {
      method: req.method || 'GET',
      headers,
      body:
        req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
    });

    const webResponse = await app.fetch(webRequest);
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

    const respBuf = Buffer.from(await webResponse.arrayBuffer());
    res.end(respBuf);
  } catch (err) {
    console.error('Dev API error:', err);
    res.statusCode = 500;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ error: 'Internal server error' }));
  }
});

server.listen(PORT, () => {
  console.log(`Subcultures Style Studio API listening on http://localhost:${PORT}`);
});
