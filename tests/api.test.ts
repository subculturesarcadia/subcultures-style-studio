import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApiApp } from '../workers/app';
import { createLocalSqliteD1, runMigrations } from '../server/sqlite-d1-adapter';

let app: ReturnType<typeof createApiApp>;
const WEBHOOK_SECRET = 'whsec_test_secret_123456';
const ADMIN_PASS = 'test-owner-password';

function signStripeBody(rawBody: string, secret: string): string {
  const ts = Math.floor(Date.now() / 1000);
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${ts}.${rawBody}`)
    .digest('hex');
  return `t=${ts},v1=${sig}`;
}

beforeAll(() => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sss-test-'));
  const dbPath = path.join(tmpDir, 'test.db');
  runMigrations(dbPath, path.resolve(process.cwd(), 'migrations'));
  const db = createLocalSqliteD1(dbPath);

  app = createApiApp(() => ({
    DB: db,
    PUBLIC_SITE_URL: 'http://localhost:5173',
    STRIPE_SECRET_KEY: '',
    STRIPE_WEBHOOK_SECRET: WEBHOOK_SECRET,
    ADMIN_PASSWORD: ADMIN_PASS,
    SESSION_SIGNING_SECRET: 'test-signing-secret-min-32-characters-long',
    ALLOW_DEV_OTP_PREVIEW: 'true',
  }));
});

describe('Subcultures Style Studio API', () => {
  it('enforces server-side bundle catalog & rejects unauthenticated admin access', async () => {
    const prodRes = await app.request('/api/products');
    expect(prodRes.status).toBe(200);
    const prodJson = (await prodRes.json()) as { products: { price_cents: number }[] };
    expect(prodJson.products.length).toBe(9);

    const adminDenied = await app.request('/api/admin/orders');
    expect(adminDenied.status).toBe(401);
  });

  it('creates checkout, rejects invalid webhook signature, processes idempotent webhook, and completes questionnaire', async () => {
    // 1. Start checkout
    const coRes = await app.request('/api/checkout/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        aesthetic: 'fairycore',
        tier: 'small',
        email: 'Buyer@Example.com',
        shippingName: 'Luna Moss',
      }),
    });
    expect(coRes.status).toBe(200);
    const coJson = (await coRes.json()) as { sessionId: string; publicReference: string };
    expect(coJson.publicReference).toMatch(/^SSS-/);

    // 2. Reject invalid Stripe signature
    const eventPayload = JSON.stringify({
      id: 'evt_123456',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: coJson.sessionId,
          payment_status: 'paid',
          payment_intent: 'pi_test_999',
        },
      },
    });

    const badWebhook = await app.request('/api/stripe/webhook', {
      method: 'POST',
      headers: { 'stripe-signature': 't=123,v1=bad' },
      body: eventPayload,
    });
    expect(badWebhook.status).toBe(400);

    // 3. Valid webhook marks order paid
    const goodWebhook = await app.request('/api/stripe/webhook', {
      method: 'POST',
      headers: { 'stripe-signature': signStripeBody(eventPayload, WEBHOOK_SECRET) },
      body: eventPayload,
    });
    expect(goodWebhook.status).toBe(200);
    const whJson = (await goodWebhook.json()) as { duplicate: boolean };
    expect(whJson.duplicate).toBe(false);

    // 4. Duplicate webhook delivery is safe and idempotent
    const dupWebhook = await app.request('/api/stripe/webhook', {
      method: 'POST',
      headers: { 'stripe-signature': signStripeBody(eventPayload, WEBHOOK_SECRET) },
      body: eventPayload,
    });
    expect(dupWebhook.status).toBe(200);
    const dupJson = (await dupWebhook.json()) as { duplicate: boolean };
    expect(dupJson.duplicate).toBe(true);

    // 5. Public order lookup without verification is rejected
    const unauthOrder = await app.request(`/api/orders/${coJson.publicReference}`);
    expect(unauthOrder.status).toBe(401);

    // 6. Verify session via checkout status endpoint (post-webhook)
    const statusRes = await app.request(`/api/checkout/status/${coJson.sessionId}`);
    expect(statusRes.status).toBe(200);
    const setCookie = statusRes.headers.get('set-cookie') || '';
    expect(setCookie).toContain('sss_customer_session=');
    const cookieHeader = setCookie.split(';')[0];

    // 7. Save draft then submit questionnaire
    const draftRes = await app.request(
      `/api/orders/${coJson.publicReference}/questionnaire`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({
          action: 'save_draft',
          topSize: 'M',
          bottomSize: '28 waist',
        }),
      },
    );
    expect(draftRes.status).toBe(200);
    expect(((await draftRes.json()) as { completionStatus: string }).completionStatus).toBe(
      'in_progress',
    );

    const submitRes = await app.request(
      `/api/orders/${coJson.publicReference}/questionnaire`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({
          action: 'submit',
          topSize: 'M',
          bottomSize: '28 waist / 30 inseam',
          favoriteColors: ['Forest Green', 'Dusty Mauve'],
          dislikesNogos: 'No bright neon pink',
          mascFemScore: 65,
          substyles: ['grungy_earthy', 'feminine_fairy'],
        }),
      },
    );
    expect(submitRes.status).toBe(200);
    expect(((await submitRes.json()) as { completionStatus: string }).completionStatus).toBe(
      'completed',
    );

    // 8. Admin login, inspect order, update fulfillment, lock questionnaire
    const adminLogin = await app.request('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: ADMIN_PASS }),
    });
    expect(adminLogin.status).toBe(200);
    const adminCookie = (adminLogin.headers.get('set-cookie') || '').split(';')[0];

    const adminList = await app.request('/api/admin/orders', {
      headers: { Cookie: adminCookie },
    });
    expect(adminList.status).toBe(200);
    const listData = (await adminList.json()) as {
      orders: { id: string; public_reference: string; fulfillment_status: string }[];
    };
    const found = listData.orders.find((o) => o.public_reference === coJson.publicReference);
    expect(found).toBeDefined();
    expect(found?.fulfillment_status).toBe('ready_for_curation');

    const lockRes = await app.request(`/api/admin/orders/${found!.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ fulfillmentStatus: 'curating', lockQuestionnaire: true }),
    });
    expect(lockRes.status).toBe(200);

    // Customer cannot overwrite locked questionnaire
    const lockedEdit = await app.request(
      `/api/orders/${coJson.publicReference}/questionnaire`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ action: 'save_draft', topSize: 'L' }),
      },
    );
    expect(lockedEdit.status).toBe(409);
  });

  it('requires email verification to save dolls and keeps marketing consent strictly separate', async () => {
    const unauthSave = await app.request('/api/customer/saved-dolls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test', skinTone: 'peach', hairId: 'h1', items: {} }),
    });
    expect(unauthSave.status).toBe(401);

    const reqOtp = await app.request('/api/customer/email-access/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'dollfan@example.com', purpose: 'profile_access' }),
    });
    expect(reqOtp.status).toBe(200);
    const { devPreviewCode } = (await reqOtp.json()) as { devPreviewCode: string };

    const verifyRes = await app.request('/api/customer/email-access/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'dollfan@example.com',
        code: devPreviewCode,
        marketingOptIn: false,
      }),
    });
    expect(verifyRes.status).toBe(200);
    const cookie = (verifyRes.headers.get('set-cookie') || '').split(';')[0];

    const meRes = await app.request('/api/customer/me', { headers: { Cookie: cookie } });
    const meJson = (await meRes.json()) as { customer: { marketingConsent: boolean } };
    expect(meJson.customer.marketingConsent).toBe(false);

    const saveDoll1 = await app.request('/api/customer/saved-dolls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        name: 'Y2K Look',
        skinTone: 'peach',
        hairId: 'hair-y2k-caramel-waves',
        items: { topId: 'top-y2k-rhinestone-cami' },
      }),
    });
    expect(saveDoll1.status).toBe(201);

    const saveDoll2 = await app.request('/api/customer/saved-dolls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        name: 'Goth Look',
        skinTone: 'porcelain',
        hairId: 'hair-alt-spiky-wolf',
        items: { topId: 'top-alt-burgundy-corset' },
      }),
    });
    expect(saveDoll2.status).toBe(201);

    const listDolls = await app.request('/api/customer/saved-dolls', {
      headers: { Cookie: cookie },
    });
    const listJson = (await listDolls.json()) as { dolls: unknown[] };
    expect(listJson.dolls.length).toBe(2);
  });
});
