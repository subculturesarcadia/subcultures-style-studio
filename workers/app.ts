import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { z } from 'zod';
import {
  AESTHETIC_BUNDLES,
  BUNDLE_TIERS,
  FULFILLMENT_STATUS_LABELS,
  isValidAesthetic,
  isValidTier,
  type AestheticId,
  type BundleTierId,
} from '../shared/catalog';
import { scoreQuizAnswers } from '../shared/quizScoring';
import { QUIZ_VERSION } from '../shared/quizData';
import {
  generateOtpCode,
  generatePublicOrderReference,
  generateToken,
  randomId,
  sha256Hex,
  signValue,
  timingSafeEqual,
  verifySignedValue,
  verifyStripeWebhookSignature,
} from './crypto';
import { sendTransactionalEmail } from './email';
import { checkRateLimit } from './rateLimit';
import type { D1DatabaseLike, EnvBindings } from './types';

const CUSTOMER_COOKIE = 'sss_customer_session';
const ADMIN_COOKIE = 'sss_admin_session';

function getSigningSecret(env: EnvBindings): string {
  return env.SESSION_SIGNING_SECRET || 'dev-only-insecure-fallback-secret-change-me';
}

function getClientIp(req: Request): string {
  return (
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'local'
  );
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isProdUrl(env: EnvBindings, reqUrl?: string): boolean {
  const configured = env.PUBLIC_SITE_URL || '';
  return configured.startsWith('https://') || (reqUrl ? reqUrl.startsWith('https://') : false);
}

function resolveSiteUrl(env: EnvBindings, req: Request): string {
  if (env.PUBLIC_SITE_URL) return env.PUBLIC_SITE_URL.replace(/\/+$/, '');
  return new URL(req.url).origin;
}

async function getAuthenticatedCustomerId(
  db: D1DatabaseLike,
  env: EnvBindings,
  cookieVal: string | undefined,
): Promise<string | null> {
  if (!cookieVal) return null;
  const sessionId = await verifySignedValue(cookieVal, getSigningSecret(env));
  if (!sessionId) return null;

  const tokenHash = await sha256Hex(sessionId);
  const row = await db
    .prepare(
      `SELECT customer_id, expires_at FROM customer_sessions WHERE token_hash = ?`,
    )
    .bind(tokenHash)
    .first<{ customer_id: string; expires_at: string }>();

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) return null;
  return row.customer_id;
}

async function isAuthenticatedAdmin(
  db: D1DatabaseLike,
  env: EnvBindings,
  cookieVal: string | undefined,
): Promise<boolean> {
  if (!cookieVal) return false;
  const sessionId = await verifySignedValue(cookieVal, getSigningSecret(env));
  if (!sessionId) return false;

  const tokenHash = await sha256Hex(sessionId);
  const row = await db
    .prepare(`SELECT id, expires_at FROM admin_sessions WHERE token_hash = ?`)
    .bind(tokenHash)
    .first<{ id: string; expires_at: string }>();

  if (!row) return false;
  return new Date(row.expires_at).getTime() > Date.now();
}

async function createCustomerSession(
  db: D1DatabaseLike,
  env: EnvBindings,
  customerId: string,
): Promise<string> {
  const rawSessionToken = generateToken();
  const tokenHash = await sha256Hex(rawSessionToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  await db
    .prepare(
      `INSERT INTO customer_sessions (id, customer_id, token_hash, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .bind(
      randomId('csess'),
      customerId,
      tokenHash,
      expiresAt.toISOString(),
      now.toISOString(),
    )
    .run();
  return signValue(rawSessionToken, getSigningSecret(env));
}

async function getOrCreateCustomer(
  db: D1DatabaseLike,
  email: string,
  displayName?: string | null,
): Promise<{ id: string; email: string }> {
  const normalized = normalizeEmail(email);
  const existing = await db
    .prepare(`SELECT id, email FROM customers WHERE email = ?`)
    .bind(normalized)
    .first<{ id: string; email: string }>();

  if (existing) return existing;

  const now = new Date().toISOString();
  const id = randomId('cust');
  await db
    .prepare(
      `INSERT INTO customers (id, email, display_name, marketing_consent, created_at, updated_at)
       VALUES (?, ?, ?, 0, ?, ?)`,
    )
    .bind(id, normalized, displayName ?? null, now, now)
    .run();

  return { id, email: normalized };
}

async function processStripeEvent(
  db: D1DatabaseLike,
  env: EnvBindings,
  event: {
    id: string;
    type: string;
    data: {
      object: Record<string, unknown>;
    };
  },
  fallbackOrigin = 'http://localhost:5173',
): Promise<{ duplicate: boolean; handled: boolean }> {
  const existingEvent = await db
    .prepare(`SELECT event_id FROM stripe_events WHERE event_id = ?`)
    .bind(event.id)
    .first<{ event_id: string }>();

  if (existingEvent) {
    return { duplicate: true, handled: true };
  }

  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO stripe_events (event_id, event_type, processed_at) VALUES (?, ?, ?)`,
    )
    .bind(event.id, event.type, now)
    .run();

  const obj = event.data.object;

  if (
    event.type === 'checkout.session.completed' ||
    event.type === 'checkout.session.async_payment_succeeded'
  ) {
    const stripeSessionId = String(obj.id || '');
    const paymentStatus = String(obj.payment_status || '');
    if (!stripeSessionId || (event.type === 'checkout.session.completed' && paymentStatus !== 'paid')) {
      return { duplicate: false, handled: true };
    }

    const order = await db
      .prepare(
        `SELECT o.id, o.public_reference, o.customer_id, o.aesthetic, o.tier, o.payment_status, c.email
         FROM orders o JOIN customers c ON o.customer_id = c.id
         WHERE o.stripe_session_id = ?`,
      )
      .bind(stripeSessionId)
      .first<{
        id: string;
        public_reference: string;
        customer_id: string;
        aesthetic: AestheticId;
        tier: BundleTierId;
        payment_status: string;
        email: string;
      }>();

    if (!order) {
      return { duplicate: false, handled: false };
    }

    const shippingDetails = obj.shipping_details as
      | { name?: string; address?: Record<string, unknown> }
      | undefined;
    const customerDetails = obj.customer_details as
      | { name?: string; address?: Record<string, unknown> }
      | undefined;

    const shippingName =
      shippingDetails?.name || customerDetails?.name || null;
    const shippingAddress =
      shippingDetails?.address || customerDetails?.address || null;
    const paymentIntentId = obj.payment_intent
      ? String(obj.payment_intent)
      : null;

    await db
      .prepare(
        `UPDATE orders
         SET payment_status = 'paid',
             stripe_payment_intent_id = COALESCE(?, stripe_payment_intent_id),
             shipping_name = COALESCE(?, shipping_name),
             shipping_address_json = COALESCE(?, shipping_address_json),
             updated_at = ?
         WHERE id = ?`,
      )
      .bind(
        paymentIntentId,
        shippingName,
        shippingAddress ? JSON.stringify(shippingAddress) : null,
        now,
        order.id,
      )
      .run();

    // Ensure questionnaire exists for this order
    const existingQ = await db
      .prepare(`SELECT id FROM questionnaires WHERE order_id = ?`)
      .bind(order.id)
      .first<{ id: string }>();

    if (!existingQ) {
      await db
        .prepare(
          `INSERT INTO questionnaires (id, order_id, customer_id, completion_status, created_at, updated_at)
           VALUES (?, ?, ?, 'not_started', ?, ?)`,
        )
        .bind(randomId('qnr'), order.id, order.customer_id, now, now)
        .run();
    }

    await db
      .prepare(
        `INSERT INTO order_audit_log (id, order_id, actor, action, details_json, created_at)
         VALUES (?, ?, 'stripe_webhook', 'payment_confirmed', ?, ?)`,
      )
      .bind(
        randomId('audit'),
        order.id,
        JSON.stringify({ eventId: event.id, paymentIntentId }),
        now,
      )
      .run();

    const siteUrl = env.PUBLIC_SITE_URL
      ? env.PUBLIC_SITE_URL.replace(/\/+$/, '')
      : fallbackOrigin;
    const bundleName = AESTHETIC_BUNDLES[order.aesthetic]?.name ?? order.aesthetic;
    await sendTransactionalEmail(db, env, {
      to: order.email,
      subject: `Order Confirmed (${order.public_reference}) — Complete Your Style Questionnaire`,
      bodyText: [
        `Thank you for your ${bundleName} (${order.tier}) order!`,
        `Order Reference: ${order.public_reference}`,
        ``,
        `Next step: complete your post-purchase personalization questionnaire so we can hand-curate your one-of-a-kind bundle:`,
        `${siteUrl}/order-questionnaire?ref=${encodeURIComponent(order.public_reference)}`,
        ``,
        `You also unlocked bonus clothing pieces in the Dress-Up Game closet for your bundle!`,
      ].join('\n'),
    });

    return { duplicate: false, handled: true };
  }

  if (event.type === 'checkout.session.expired') {
    const stripeSessionId = String(obj.id || '');
    if (stripeSessionId) {
      await db
        .prepare(
          `UPDATE orders SET payment_status = 'failed', updated_at = ?
           WHERE stripe_session_id = ? AND payment_status = 'pending'`,
        )
        .bind(now, stripeSessionId)
        .run();
    }
    return { duplicate: false, handled: true };
  }

  if (event.type === 'charge.refunded') {
    const paymentIntentId = String(obj.payment_intent || '');
    if (paymentIntentId) {
      const refundedFull = Number(obj.amount_refunded || 0) >= Number(obj.amount || 0);
      await db
        .prepare(
          `UPDATE orders SET payment_status = ?, updated_at = ?
           WHERE stripe_payment_intent_id = ?`,
        )
        .bind(refundedFull ? 'refunded' : 'partially_refunded', now, paymentIntentId)
        .run();
    }
    return { duplicate: false, handled: true };
  }

  return { duplicate: false, handled: false };
}

export function createApiApp(getBindings: (c: { env: unknown }) => EnvBindings) {
  const app = new Hono();

  app.use('/api/*', async (c, next) => {
    const env = getBindings(c);
    const reqOrigin = new URL(c.req.raw.url).origin;
    const allowedOrigin = env.PUBLIC_SITE_URL ? env.PUBLIC_SITE_URL.replace(/\/+$/, '') : reqOrigin;
    return cors({
      origin: (origin) => {
        if (!origin) return allowedOrigin;
        if (
          origin === allowedOrigin ||
          origin === reqOrigin ||
          origin.startsWith('http://localhost:') ||
          origin.startsWith('http://127.0.0.1:')
        ) {
          return origin;
        }
        return allowedOrigin;
      },
      credentials: true,
    })(c, next);
  });

  app.get('/api/health', async (c) => {
    const env = getBindings(c);
    return c.json({
      ok: true,
      stripeConfigured: Boolean(env.STRIPE_SECRET_KEY),
      emailConfigured: Boolean(env.RESEND_API_KEY),
    });
  });

  app.get('/api/products', async (c) => {
    const env = getBindings(c);
    const { results } = await env.DB.prepare(
      `SELECT id, aesthetic, tier, clothing_count, accessory_count, price_cents, active FROM products WHERE active = 1`,
    ).all();
    return c.json({
      tiers: BUNDLE_TIERS,
      aesthetics: Object.values(AESTHETIC_BUNDLES),
      products: results,
    });
  });

  // =========================================================================
  // CHECKOUT & STRIPE
  // =========================================================================
  const checkoutSchema = z.object({
    aesthetic: z.enum(['y2k', 'fairycore', 'alternative']),
    tier: z.enum(['mini', 'small', 'medium']),
    email: z.string().email().max(254),
    shippingName: z.string().trim().min(1).max(120).optional(),
    shippingLine1: z.string().trim().max(200).optional(),
    shippingCity: z.string().trim().max(100).optional(),
    shippingState: z.string().trim().max(80).optional(),
    shippingPostal: z.string().trim().max(30).optional(),
    linkedDollId: z.string().max(64).optional().nullable(),
    linkedQuizResultId: z.string().max(64).optional().nullable(),
  });

  app.post('/api/checkout/session', async (c) => {
    const env = getBindings(c);
    const ip = getClientIp(c.req.raw);
    const rl = checkRateLimit(`checkout:${ip}`, 20, 60_000);
    if (!rl.allowed) {
      return c.json({ error: 'Too many checkout attempts. Please wait a moment.' }, 429);
    }

    const body = await c.req.json().catch(() => null);
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'Invalid checkout details.', details: parsed.error.flatten() }, 400);
    }

    const { aesthetic, tier, email, shippingName, shippingLine1, shippingCity, shippingState, shippingPostal, linkedDollId, linkedQuizResultId } = parsed.data;

    if (!isValidAesthetic(aesthetic) || !isValidTier(tier)) {
      return c.json({ error: 'Invalid aesthetic or tier.' }, 400);
    }

    // Always look up canonical price server-side
    const product = await env.DB.prepare(
      `SELECT id, clothing_count, accessory_count, price_cents FROM products
       WHERE aesthetic = ? AND tier = ? AND active = 1`,
    )
      .bind(aesthetic, tier)
      .first<{
        id: string;
        clothing_count: number;
        accessory_count: number;
        price_cents: number;
      }>();

    if (!product) {
      return c.json({ error: 'Selected bundle is currently unavailable.' }, 404);
    }

    const customer = await getOrCreateCustomer(env.DB, email, shippingName ?? null);
    const orderId = randomId('ord');
    const publicReference = generatePublicOrderReference();
    const now = new Date().toISOString();
    const siteUrl = resolveSiteUrl(env, c.req.raw);
    const shippingAddr =
      shippingLine1 && shippingCity
        ? {
            line1: shippingLine1,
            city: shippingCity,
            state: shippingState || '',
            postal_code: shippingPostal || '',
            country: 'US',
          }
        : null;

    if (env.STRIPE_SECRET_KEY) {
      const params = new URLSearchParams();
      params.set('mode', 'payment');
      params.set('customer_email', customer.email);
      params.set('shipping_address_collection[allowed_countries][0]', 'US');
      params.set('line_items[0][price_data][currency]', 'usd');
      params.set('line_items[0][price_data][unit_amount]', String(product.price_cents));
      params.set(
        'line_items[0][price_data][product_data][name]',
        `${AESTHETIC_BUNDLES[aesthetic].name} — ${tier.toUpperCase()}`,
      );
      params.set(
        'line_items[0][price_data][product_data][description]',
        `Individually curated physical bundle (${product.clothing_count} clothing items + ${product.accessory_count} accessory).`,
      );
      params.set('line_items[0][quantity]', '1');
      params.set(
        'success_url',
        `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      );
      params.set(
        'cancel_url',
        `${siteUrl}/checkout/cancel?ref=${encodeURIComponent(publicReference)}`,
      );
      params.set('metadata[order_id]', orderId);
      params.set('metadata[public_reference]', publicReference);
      params.set('metadata[aesthetic]', aesthetic);
      params.set('metadata[tier]', tier);

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });

      const stripeJson = (await stripeRes.json().catch(() => null)) as
        | { id?: string; url?: string; error?: { message?: string } }
        | null;

      if (!stripeRes.ok || !stripeJson?.id || !stripeJson?.url) {
        return c.json(
          { error: stripeJson?.error?.message || 'Unable to start Stripe Checkout.' },
          502,
        );
      }

      await env.DB.prepare(
        `INSERT INTO orders (
          id, public_reference, customer_id, stripe_session_id, aesthetic, tier,
          price_cents, payment_status, fulfillment_status, shipping_name, shipping_address_json,
          linked_doll_id, linked_quiz_result_id, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 'awaiting_questionnaire', ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          orderId,
          publicReference,
          customer.id,
          stripeJson.id,
          aesthetic,
          tier,
          product.price_cents,
          shippingName ?? null,
          shippingAddr ? JSON.stringify(shippingAddr) : null,
          linkedDollId ?? null,
          linkedQuizResultId ?? null,
          now,
          now,
        )
        .run();

      return c.json({
        mode: 'stripe',
        checkoutUrl: stripeJson.url,
        publicReference,
        sessionId: stripeJson.id,
      });
    }

    // Local test mode (when STRIPE_SECRET_KEY is unset): uses our local Stripe-webhook-verified test simulator
    const mockSessionId = `cs_test_${generateToken().slice(0, 24)}`;
    await env.DB.prepare(
      `INSERT INTO orders (
        id, public_reference, customer_id, stripe_session_id, aesthetic, tier,
        price_cents, payment_status, fulfillment_status, shipping_name, shipping_address_json,
        linked_doll_id, linked_quiz_result_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 'awaiting_questionnaire', ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        orderId,
        publicReference,
        customer.id,
        mockSessionId,
        aesthetic,
        tier,
        product.price_cents,
        shippingName ?? null,
        shippingAddr ? JSON.stringify(shippingAddr) : null,
        linkedDollId ?? null,
        linkedQuizResultId ?? null,
        now,
        now,
      )
      .run();

    return c.json({
      mode: 'test_simulator',
      checkoutUrl: `/checkout/test-stripe?session_id=${encodeURIComponent(mockSessionId)}`,
      publicReference,
      sessionId: mockSessionId,
    });
  });

  // Local test simulator endpoint — ONLY active when STRIPE_SECRET_KEY is unset
  app.post('/api/checkout/test-simulate', async (c) => {
    const env = getBindings(c);
    if (env.STRIPE_SECRET_KEY) {
      return c.json({ error: 'Disabled when live/test Stripe secret key is active.' }, 403);
    }

    const body = await c.req.json().catch(() => null);
    const sessionId = String(body?.sessionId || '');
    const outcome = body?.outcome === 'cancel' ? 'cancel' : 'paid';
    if (!sessionId.startsWith('cs_test_')) {
      return c.json({ error: 'Invalid test session ID.' }, 400);
    }

    const order = await env.DB.prepare(
      `SELECT id, public_reference, shipping_name, shipping_address_json FROM orders WHERE stripe_session_id = ?`,
    )
      .bind(sessionId)
      .first<{
        id: string;
        public_reference: string;
        shipping_name: string | null;
        shipping_address_json: string | null;
      }>();

    if (!order) {
      return c.json({ error: 'Order session not found.' }, 404);
    }

    if (outcome === 'cancel') {
      await processStripeEvent(env.DB, env, {
        id: `evt_test_exp_${sessionId}`,
        type: 'checkout.session.expired',
        data: { object: { id: sessionId } },
      });
      return c.json({ status: 'canceled', publicReference: order.public_reference });
    }

    const shippingName =
      typeof body?.shippingName === 'string' && body.shippingName.trim()
        ? body.shippingName.trim()
        : order.shipping_name || 'Test Customer';
    const shippingAddress =
      body?.shippingAddress ||
      (order.shipping_address_json ? JSON.parse(order.shipping_address_json) : {
        line1: '123 Vintage Way',
        city: 'Orlando',
        state: 'FL',
        postal_code: '32801',
        country: 'US',
      });

    await processStripeEvent(env.DB, env, {
      id: `evt_test_paid_${sessionId}`,
      type: 'checkout.session.completed',
      data: {
        object: {
          id: sessionId,
          payment_status: 'paid',
          payment_intent: `pi_test_${sessionId.slice(8)}`,
          shipping_details: {
            name: shippingName,
            address: shippingAddress,
          },
        },
      },
    });

    return c.json({
      status: 'paid',
      publicReference: order.public_reference,
    });
  });

  app.post('/api/stripe/webhook', async (c) => {
    const env = getBindings(c);
    const rawBody = await c.req.text();
    const signature = c.req.header('stripe-signature');

    if (!env.STRIPE_WEBHOOK_SECRET) {
      return c.json({ error: 'Stripe webhook secret not configured.' }, 500);
    }

    const valid = await verifyStripeWebhookSignature(
      rawBody,
      signature,
      env.STRIPE_WEBHOOK_SECRET,
    );
    if (!valid) {
      return c.json({ error: 'Invalid Stripe webhook signature.' }, 400);
    }

    const event = JSON.parse(rawBody) as {
      id: string;
      type: string;
      data: { object: Record<string, unknown> };
    };

    const result = await processStripeEvent(
      env.DB,
      env,
      event,
      new URL(c.req.raw.url).origin,
    );
    return c.json({ received: true, ...result });
  });

  // Checkout success verification endpoint — looks up by non-guessable Stripe session_id
  // and grants a customer session cookie ONLY once webhook-confirmed paid.
  app.get('/api/checkout/status/:sessionId', async (c) => {
    const env = getBindings(c);
    const sessionId = c.req.param('sessionId');
    if (!sessionId || sessionId.length < 10) {
      return c.json({ error: 'Invalid session ID.' }, 400);
    }

    const order = await env.DB.prepare(
      `SELECT o.id, o.public_reference, o.customer_id, o.aesthetic, o.tier, o.price_cents,
              o.payment_status, o.fulfillment_status, c.email
       FROM orders o JOIN customers c ON o.customer_id = c.id
       WHERE o.stripe_session_id = ?`,
    )
      .bind(sessionId)
      .first<{
        id: string;
        public_reference: string;
        customer_id: string;
        aesthetic: AestheticId;
        tier: BundleTierId;
        price_cents: number;
        payment_status: string;
        fulfillment_status: string;
        email: string;
      }>();

    if (!order) {
      return c.json({ error: 'Checkout session not found.' }, 404);
    }

    if (order.payment_status === 'paid') {
      const signedCookie = await createCustomerSession(
        env.DB,
        env,
        order.customer_id,
      );
      setCookie(c, CUSTOMER_COOKIE, signedCookie, {
        httpOnly: true,
        sameSite: 'Lax',
        secure: isProdUrl(env, c.req.raw.url),
        path: '/',
        maxAge: 14 * 24 * 60 * 60,
      });
    }

    return c.json({
      publicReference: order.public_reference,
      aesthetic: order.aesthetic,
      tier: order.tier,
      priceCents: order.price_cents,
      paymentStatus: order.payment_status,
      fulfillmentStatus: order.fulfillment_status,
    });
  });

  // =========================================================================
  // PASSWORDLESS CUSTOMER IDENTITY (EMAIL CODE / MAGIC LINK)
  // =========================================================================
  const emailAccessReqSchema = z.object({
    email: z.string().email().max(254),
    purpose: z.enum(['profile_access', 'order_lookup']).default('profile_access'),
    orderReference: z.string().trim().max(32).optional(),
  });

  app.post('/api/customer/email-access/request', async (c) => {
    const env = getBindings(c);
    const ip = getClientIp(c.req.raw);
    const rl = checkRateLimit(`email-access:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return c.json({ error: 'Too many requests. Please wait a minute.' }, 429);
    }

    const body = await c.req.json().catch(() => null);
    const parsed = emailAccessReqSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'Please enter a valid email address.' }, 400);
    }

    const email = normalizeEmail(parsed.data.email);
    const purpose = parsed.data.purpose;
    const orderRef = parsed.data.orderReference?.toUpperCase() || null;

    if (purpose === 'order_lookup') {
      if (!orderRef) {
        return c.json({ error: 'Order reference is required.' }, 400);
      }
      const match = await env.DB.prepare(
        `SELECT o.id FROM orders o JOIN customers c ON o.customer_id = c.id
         WHERE o.public_reference = ? AND c.email = ? AND o.payment_status = 'paid'`,
      )
        .bind(orderRef, email)
        .first<{ id: string }>();

      // Do not reveal whether the order or email exists; return uniform message
      if (!match) {
        return c.json({
          sent: true,
          message:
            'If that order reference and email match a paid order, a verification code has been sent.',
        });
      }
    } else {
      await getOrCreateCustomer(env.DB, email);
    }

    const otpCode = generateOtpCode();
    const magicToken = generateToken();
    const codeHash = await sha256Hex(otpCode);
    const tokenHash = await sha256Hex(magicToken);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 15 * 60 * 1000);

    await env.DB.prepare(
      `INSERT INTO email_tokens (id, email, code_hash, token_hash, purpose, order_reference, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        randomId('etok'),
        email,
        codeHash,
        tokenHash,
        purpose,
        orderRef,
        expiresAt.toISOString(),
        now.toISOString(),
      )
      .run();

    const siteUrl = resolveSiteUrl(env, c.req.raw);
    const verifyPath =
      purpose === 'order_lookup' && orderRef
        ? `/order-questionnaire?ref=${encodeURIComponent(orderRef)}&token=${encodeURIComponent(magicToken)}`
        : `/profile?token=${encodeURIComponent(magicToken)}`;

    await sendTransactionalEmail(env.DB, env, {
      to: email,
      subject:
        purpose === 'order_lookup'
          ? `Your verification code for order ${orderRef}`
          : 'Your Subcultures Style Studio sign-in code',
      bodyText: [
        `Your 6-digit verification code is: ${otpCode}`,
        ``,
        `Or open this single-use link (expires in 15 minutes):`,
        `${siteUrl}${verifyPath}`,
      ].join('\n'),
    });

    const response: Record<string, unknown> = {
      sent: true,
      message:
        purpose === 'order_lookup'
          ? 'If that order reference and email match a paid order, a verification code has been sent.'
          : 'Verification code sent! Check your email (expires in 15 minutes).',
    };

    if (env.ALLOW_DEV_OTP_PREVIEW === 'true') {
      response.devPreviewCode = otpCode;
      response.devPreviewToken = magicToken;
    }

    return c.json(response);
  });

  const emailVerifySchema = z.object({
    email: z.string().email().max(254).optional(),
    code: z.string().trim().min(6).max(6).optional(),
    token: z.string().trim().min(16).max(128).optional(),
    marketingOptIn: z.boolean().optional(),
  });

  app.post('/api/customer/email-access/verify', async (c) => {
    const env = getBindings(c);
    const ip = getClientIp(c.req.raw);
    const rl = checkRateLimit(`email-verify:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return c.json({ error: 'Too many verification attempts. Wait a moment.' }, 429);
    }

    const body = await c.req.json().catch(() => null);
    const parsed = emailVerifySchema.safeParse(body);
    if (!parsed.success || (!parsed.data.code && !parsed.data.token)) {
      return c.json({ error: 'Provide either a 6-digit code or verification link token.' }, 400);
    }

    let row: {
      id: string;
      email: string;
      purpose: string;
      order_reference: string | null;
      expires_at: string;
      used_at: string | null;
    } | null = null;

    if (parsed.data.token) {
      const tokenHash = await sha256Hex(parsed.data.token);
      row = await env.DB.prepare(
        `SELECT id, email, purpose, order_reference, expires_at, used_at
         FROM email_tokens WHERE token_hash = ?`,
      )
        .bind(tokenHash)
        .first();
    } else if (parsed.data.email && parsed.data.code) {
      const email = normalizeEmail(parsed.data.email);
      const codeHash = await sha256Hex(parsed.data.code);
      row = await env.DB.prepare(
        `SELECT id, email, purpose, order_reference, expires_at, used_at
         FROM email_tokens
         WHERE email = ? AND code_hash = ?
         ORDER BY created_at DESC LIMIT 1`,
      )
        .bind(email, codeHash)
        .first();
    }

    if (!row || row.used_at || new Date(row.expires_at).getTime() <= Date.now()) {
      return c.json({ error: 'Invalid or expired verification code.' }, 401);
    }

    const now = new Date().toISOString();
    await env.DB.prepare(`UPDATE email_tokens SET used_at = ? WHERE id = ?`)
      .bind(now, row.id)
      .run();

    const customer = await getOrCreateCustomer(env.DB, row.email);
    await env.DB.prepare(
      `UPDATE customers SET email_verified_at = COALESCE(email_verified_at, ?), updated_at = ? WHERE id = ?`,
    )
      .bind(now, now, customer.id)
      .run();

    // Marketing consent is ONLY updated when explicitly true (never bundled automatically)
    if (parsed.data.marketingOptIn === true) {
      await env.DB.prepare(
        `UPDATE customers SET marketing_consent = 1, marketing_consent_at = ?, updated_at = ? WHERE id = ?`,
      )
        .bind(now, now, customer.id)
        .run();
    }

    const signedCookie = await createCustomerSession(env.DB, env, customer.id);
    setCookie(c, CUSTOMER_COOKIE, signedCookie, {
      httpOnly: true,
      sameSite: 'Lax',
      secure: isProdUrl(env, c.req.raw.url),
      path: '/',
      maxAge: 14 * 24 * 60 * 60,
    });

    return c.json({
      verified: true,
      email: customer.email,
      purpose: row.purpose,
      orderReference: row.order_reference,
    });
  });

  app.get('/api/customer/me', async (c) => {
    const env = getBindings(c);
    const customerId = await getAuthenticatedCustomerId(
      env.DB,
      env,
      getCookie(c, CUSTOMER_COOKIE),
    );
    if (!customerId) {
      return c.json({ authenticated: false, customer: null, orders: [], paidAesthetics: [] });
    }

    const customer = await env.DB.prepare(
      `SELECT id, email, display_name, marketing_consent, marketing_consent_at, created_at
       FROM customers WHERE id = ?`,
    )
      .bind(customerId)
      .first<{
        id: string;
        email: string;
        display_name: string | null;
        marketing_consent: number;
        marketing_consent_at: string | null;
        created_at: string;
      }>();

    if (!customer) {
      return c.json({ authenticated: false, customer: null, orders: [], paidAesthetics: [] });
    }

    const { results: orders } = await env.DB.prepare(
      `SELECT o.public_reference, o.aesthetic, o.tier, o.price_cents, o.payment_status,
              o.fulfillment_status, o.created_at,
              COALESCE(q.completion_status, 'not_started') as questionnaire_status
       FROM orders o
       LEFT JOIN questionnaires q ON q.order_id = o.id
       WHERE o.customer_id = ? AND o.payment_status = 'paid'
       ORDER BY o.created_at DESC`,
    )
      .bind(customerId)
      .all<{
        public_reference: string;
        aesthetic: AestheticId;
        tier: BundleTierId;
        price_cents: number;
        payment_status: string;
        fulfillment_status: string;
        created_at: string;
        questionnaire_status: string;
      }>();

    const paidAesthetics = Array.from(new Set(orders.map((o) => o.aesthetic)));

    return c.json({
      authenticated: true,
      customer: {
        id: customer.id,
        email: customer.email,
        displayName: customer.display_name,
        marketingConsent: Boolean(customer.marketing_consent),
        marketingConsentAt: customer.marketing_consent_at,
        createdAt: customer.created_at,
      },
      orders,
      paidAesthetics,
    });
  });

  app.post('/api/customer/logout', async (c) => {
    const env = getBindings(c);
    const cookieVal = getCookie(c, CUSTOMER_COOKIE);
    if (cookieVal) {
      const sessionId = await verifySignedValue(cookieVal, getSigningSecret(env));
      if (sessionId) {
        const tokenHash = await sha256Hex(sessionId);
        await env.DB.prepare(`DELETE FROM customer_sessions WHERE token_hash = ?`)
          .bind(tokenHash)
          .run();
      }
    }
    deleteCookie(c, CUSTOMER_COOKIE, { path: '/' });
    return c.json({ ok: true });
  });

  app.patch('/api/customer/marketing-consent', async (c) => {
    const env = getBindings(c);
    const customerId = await getAuthenticatedCustomerId(
      env.DB,
      env,
      getCookie(c, CUSTOMER_COOKIE),
    );
    if (!customerId) return c.json({ error: 'Authentication required.' }, 401);

    const body = await c.req.json().catch(() => null);
    const consent = Boolean(body?.marketingConsent);
    const now = new Date().toISOString();

    await env.DB.prepare(
      `UPDATE customers SET marketing_consent = ?, marketing_consent_at = ?, updated_at = ? WHERE id = ?`,
    )
      .bind(consent ? 1 : 0, consent ? now : null, now, customerId)
      .run();

    return c.json({ marketingConsent: consent });
  });

  // =========================================================================
  // SAVED DOLLS
  // =========================================================================
  const saveDollSchema = z.object({
    name: z.string().trim().min(1).max(60),
    skinTone: z.string().trim().min(1).max(40),
    hairId: z.string().trim().min(1).max(80),
    items: z.record(z.string(), z.string().nullable()),
  });

  app.get('/api/customer/saved-dolls', async (c) => {
    const env = getBindings(c);
    const customerId = await getAuthenticatedCustomerId(
      env.DB,
      env,
      getCookie(c, CUSTOMER_COOKIE),
    );
    if (!customerId) return c.json({ error: 'Authentication required.' }, 401);

    const { results } = await env.DB.prepare(
      `SELECT id, name, skin_tone, hair_id, items_json, created_at, updated_at
       FROM saved_dolls WHERE customer_id = ? ORDER BY updated_at DESC`,
    )
      .bind(customerId)
      .all<{
        id: string;
        name: string;
        skin_tone: string;
        hair_id: string;
        items_json: string;
        created_at: string;
        updated_at: string;
      }>();

    return c.json({
      dolls: results.map((d) => ({
        id: d.id,
        name: d.name,
        skinTone: d.skin_tone,
        hairId: d.hair_id,
        items: JSON.parse(d.items_json),
        createdAt: d.created_at,
        updatedAt: d.updated_at,
      })),
    });
  });

  app.post('/api/customer/saved-dolls', async (c) => {
    const env = getBindings(c);
    const customerId = await getAuthenticatedCustomerId(
      env.DB,
      env,
      getCookie(c, CUSTOMER_COOKIE),
    );
    if (!customerId) return c.json({ error: 'Authentication required to save dolls.' }, 401);

    const body = await c.req.json().catch(() => null);
    const parsed = saveDollSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'Invalid doll configuration.' }, 400);
    }

    const now = new Date().toISOString();
    const id = randomId('doll');
    await env.DB.prepare(
      `INSERT INTO saved_dolls (id, customer_id, name, skin_tone, hair_id, items_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        customerId,
        parsed.data.name,
        parsed.data.skinTone,
        parsed.data.hairId,
        JSON.stringify(parsed.data.items),
        now,
        now,
      )
      .run();

    return c.json({
      id,
      name: parsed.data.name,
      skinTone: parsed.data.skinTone,
      hairId: parsed.data.hairId,
      items: parsed.data.items,
      createdAt: now,
      updatedAt: now,
    }, 201);
  });

  app.delete('/api/customer/saved-dolls/:id', async (c) => {
    const env = getBindings(c);
    const customerId = await getAuthenticatedCustomerId(
      env.DB,
      env,
      getCookie(c, CUSTOMER_COOKIE),
    );
    if (!customerId) return c.json({ error: 'Authentication required.' }, 401);

    const id = c.req.param('id');
    await env.DB.prepare(
      `DELETE FROM saved_dolls WHERE id = ? AND customer_id = ?`,
    )
      .bind(id, customerId)
      .run();
    return c.json({ ok: true });
  });

  // =========================================================================
  // QUIZ RESULTS
  // =========================================================================
  const quizSaveSchema = z.object({
    answers: z.record(z.string(), z.string()),
  });

  app.post('/api/quiz-results', async (c) => {
    const env = getBindings(c);
    const body = await c.req.json().catch(() => null);
    const parsed = quizSaveSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'Invalid quiz answers.' }, 400);
    }

    const customerId = await getAuthenticatedCustomerId(
      env.DB,
      env,
      getCookie(c, CUSTOMER_COOKIE),
    );

    const scored = scoreQuizAnswers(parsed.data.answers);
    const id = randomId('quiz');
    const now = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO quiz_results (id, customer_id, primary_aesthetic, scores_json, substyle_tags_json, answers_json, quiz_version, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        customerId,
        scored.primaryAesthetic,
        JSON.stringify(scored),
        JSON.stringify(scored.topSubstyles),
        JSON.stringify(parsed.data.answers),
        QUIZ_VERSION,
        now,
      )
      .run();

    return c.json({ id, savedToProfile: Boolean(customerId), result: scored }, 201);
  });

  app.get('/api/customer/quiz-results', async (c) => {
    const env = getBindings(c);
    const customerId = await getAuthenticatedCustomerId(
      env.DB,
      env,
      getCookie(c, CUSTOMER_COOKIE),
    );
    if (!customerId) return c.json({ error: 'Authentication required.' }, 401);

    const { results } = await env.DB.prepare(
      `SELECT id, primary_aesthetic, scores_json, created_at FROM quiz_results
       WHERE customer_id = ? ORDER BY created_at DESC LIMIT 20`,
    )
      .bind(customerId)
      .all<{
        id: string;
        primary_aesthetic: AestheticId;
        scores_json: string;
        created_at: string;
      }>();

    return c.json({
      results: results.map((r) => ({
        id: r.id,
        primaryAesthetic: r.primary_aesthetic,
        result: JSON.parse(r.scores_json),
        createdAt: r.created_at,
      })),
    });
  });

  app.post('/api/quiz-results/:id/attach', async (c) => {
    const env = getBindings(c);
    const customerId = await getAuthenticatedCustomerId(
      env.DB,
      env,
      getCookie(c, CUSTOMER_COOKIE),
    );
    if (!customerId) return c.json({ error: 'Authentication required.' }, 401);

    const id = c.req.param('id');
    await env.DB.prepare(
      `UPDATE quiz_results SET customer_id = ? WHERE id = ? AND customer_id IS NULL`,
    )
      .bind(customerId, id)
      .run();

    return c.json({ ok: true });
  });

  // =========================================================================
  // ORDER & POST-PURCHASE QUESTIONNAIRE (CUSTOMER-SCOPED)
  // =========================================================================
  app.get('/api/orders/:publicReference', async (c) => {
    const env = getBindings(c);
    const customerId = await getAuthenticatedCustomerId(
      env.DB,
      env,
      getCookie(c, CUSTOMER_COOKIE),
    );
    if (!customerId) return c.json({ error: 'Verification required.' }, 401);

    const ref = c.req.param('publicReference').toUpperCase();
    const order = await env.DB.prepare(
      `SELECT o.id, o.public_reference, o.aesthetic, o.tier, o.price_cents,
              o.payment_status, o.fulfillment_status, o.linked_doll_id, o.created_at
       FROM orders o
       WHERE o.public_reference = ? AND o.customer_id = ?`,
    )
      .bind(ref, customerId)
      .first();

    if (!order) return c.json({ error: 'Order not found.' }, 404);
    return c.json({ order });
  });

  app.get('/api/orders/:publicReference/questionnaire', async (c) => {
    const env = getBindings(c);
    const customerId = await getAuthenticatedCustomerId(
      env.DB,
      env,
      getCookie(c, CUSTOMER_COOKIE),
    );
    if (!customerId) return c.json({ error: 'Verification required.' }, 401);

    const ref = c.req.param('publicReference').toUpperCase();
    const order = await env.DB.prepare(
      `SELECT id, public_reference, aesthetic, tier, payment_status, fulfillment_status, linked_doll_id
       FROM orders WHERE public_reference = ? AND customer_id = ?`,
    )
      .bind(ref, customerId)
      .first<{
        id: string;
        public_reference: string;
        aesthetic: AestheticId;
        tier: BundleTierId;
        payment_status: string;
        fulfillment_status: string;
        linked_doll_id: string | null;
      }>();

    if (!order) return c.json({ error: 'Order not found.' }, 404);
    if (order.payment_status !== 'paid') {
      return c.json({ error: 'Questionnaire opens once payment is confirmed.' }, 403);
    }

    const q = await env.DB.prepare(
      `SELECT id, top_size, top_size_notes, bottom_size, favorite_colors_json,
              dislikes_nogos, masc_fem_score, substyles_json, additional_notes,
              completion_status, submitted_at, locked_at, updated_at
       FROM questionnaires WHERE order_id = ?`,
    )
      .bind(order.id)
      .first<{
        id: string;
        top_size: string | null;
        top_size_notes: string | null;
        bottom_size: string | null;
        favorite_colors_json: string;
        dislikes_nogos: string | null;
        masc_fem_score: number;
        substyles_json: string;
        additional_notes: string | null;
        completion_status: string;
        submitted_at: string | null;
        locked_at: string | null;
        updated_at: string;
      }>();

    return c.json({
      order,
      questionnaire: q
        ? {
            id: q.id,
            topSize: q.top_size || '',
            topSizeNotes: q.top_size_notes || '',
            bottomSize: q.bottom_size || '',
            favoriteColors: JSON.parse(q.favorite_colors_json || '[]'),
            dislikesNogos: q.dislikes_nogos || '',
            mascFemScore: q.masc_fem_score ?? 50,
            substyles: JSON.parse(q.substyles_json || '[]'),
            additionalNotes: q.additional_notes || '',
            completionStatus: q.completion_status,
            submittedAt: q.submitted_at,
            lockedAt: q.locked_at,
            updatedAt: q.updated_at,
          }
        : null,
    });
  });

  const questionnaireSaveSchema = z.object({
    action: z.enum(['save_draft', 'submit']).default('save_draft'),
    topSize: z.string().trim().max(60).optional().default(''),
    topSizeNotes: z.string().trim().max(300).optional().default(''),
    bottomSize: z.string().trim().max(120).optional().default(''),
    favoriteColors: z.array(z.string().trim().max(40)).max(15).optional().default([]),
    dislikesNogos: z.string().trim().max(1000).optional().default(''),
    mascFemScore: z.number().int().min(0).max(100).optional().default(50),
    substyles: z.array(z.string().trim().max(50)).max(10).optional().default([]),
    additionalNotes: z.string().trim().max(1000).optional().default(''),
    linkedDollId: z.string().trim().max(64).optional().nullable(),
  });

  app.put('/api/orders/:publicReference/questionnaire', async (c) => {
    const env = getBindings(c);
    const customerId = await getAuthenticatedCustomerId(
      env.DB,
      env,
      getCookie(c, CUSTOMER_COOKIE),
    );
    if (!customerId) return c.json({ error: 'Verification required.' }, 401);

    const ref = c.req.param('publicReference').toUpperCase();
    const order = await env.DB.prepare(
      `SELECT id, payment_status, fulfillment_status FROM orders
       WHERE public_reference = ? AND customer_id = ?`,
    )
      .bind(ref, customerId)
      .first<{ id: string; payment_status: string; fulfillment_status: string }>();

    if (!order) return c.json({ error: 'Order not found.' }, 404);
    if (order.payment_status !== 'paid') {
      return c.json({ error: 'Order payment is not confirmed.' }, 403);
    }

    const existing = await env.DB.prepare(
      `SELECT id, completion_status, locked_at, submitted_at FROM questionnaires WHERE order_id = ?`,
    )
      .bind(order.id)
      .first<{
        id: string;
        completion_status: string;
        locked_at: string | null;
        submitted_at: string | null;
      }>();

    if (existing?.locked_at) {
      return c.json(
        { error: 'This questionnaire has been locked for curation. Contact support to request changes.' },
        409,
      );
    }

    const body = await c.req.json().catch(() => null);
    const parsed = questionnaireSaveSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'Invalid questionnaire values.', details: parsed.error.flatten() }, 400);
    }

    const data = parsed.data;
    if (data.action === 'submit') {
      if (!data.topSize || !data.bottomSize || data.favoriteColors.length === 0) {
        return c.json(
          { error: 'Please provide your top size, bottom size, and at least one favorite color before submitting.' },
          400,
        );
      }
    }

    const now = new Date().toISOString();
    const nextStatus =
      data.action === 'submit'
        ? 'completed'
        : existing?.completion_status === 'completed'
          ? 'completed'
          : 'in_progress';
    const submittedAt =
      data.action === 'submit' ? now : existing?.submitted_at ?? null;

    if (existing) {
      await env.DB.prepare(
        `UPDATE questionnaires
         SET top_size = ?, top_size_notes = ?, bottom_size = ?, favorite_colors_json = ?,
             dislikes_nogos = ?, masc_fem_score = ?, substyles_json = ?, additional_notes = ?,
             completion_status = ?, submitted_at = ?, updated_at = ?
         WHERE id = ?`,
      )
        .bind(
          data.topSize,
          data.topSizeNotes,
          data.bottomSize,
          JSON.stringify(data.favoriteColors),
          data.dislikesNogos,
          data.mascFemScore,
          JSON.stringify(data.substyles),
          data.additionalNotes,
          nextStatus,
          submittedAt,
          now,
          existing.id,
        )
        .run();
    } else {
      await env.DB.prepare(
        `INSERT INTO questionnaires (
          id, order_id, customer_id, top_size, top_size_notes, bottom_size,
          favorite_colors_json, dislikes_nogos, masc_fem_score, substyles_json,
          additional_notes, completion_status, submitted_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          randomId('qnr'),
          order.id,
          customerId,
          data.topSize,
          data.topSizeNotes,
          data.bottomSize,
          JSON.stringify(data.favoriteColors),
          data.dislikesNogos,
          data.mascFemScore,
          JSON.stringify(data.substyles),
          data.additionalNotes,
          nextStatus,
          submittedAt,
          now,
          now,
        )
        .run();
    }

    if (data.linkedDollId !== undefined) {
      // Ensure linked doll belongs to this customer if non-null
      if (data.linkedDollId) {
        const ownsDoll = await env.DB.prepare(
          `SELECT id FROM saved_dolls WHERE id = ? AND customer_id = ?`,
        )
          .bind(data.linkedDollId, customerId)
          .first();
        if (ownsDoll) {
          await env.DB.prepare(
            `UPDATE orders SET linked_doll_id = ?, updated_at = ? WHERE id = ?`,
          )
            .bind(data.linkedDollId, now, order.id)
            .run();
        }
      } else {
        await env.DB.prepare(
          `UPDATE orders SET linked_doll_id = NULL, updated_at = ? WHERE id = ?`,
        )
          .bind(now, order.id)
          .run();
      }
    }

    if (data.action === 'submit' && order.fulfillment_status === 'awaiting_questionnaire') {
      await env.DB.prepare(
        `UPDATE orders SET fulfillment_status = 'ready_for_curation', updated_at = ? WHERE id = ?`,
      )
        .bind(now, order.id)
        .run();
    }

    return c.json({
      ok: true,
      completionStatus: nextStatus,
      submittedAt,
    });
  });

  // =========================================================================
  // PRIVATE OWNER ADMIN
  // =========================================================================
  app.post('/api/admin/login', async (c) => {
    const env = getBindings(c);
    const ip = getClientIp(c.req.raw);
    const rl = checkRateLimit(`admin-login:${ip}`, 8, 60_000);
    if (!rl.allowed) {
      return c.json({ error: 'Too many login attempts. Please wait a minute.' }, 429);
    }

    const expectedPassword = env.ADMIN_PASSWORD;
    if (!expectedPassword) {
      return c.json({ error: 'Admin password is not configured on the server.' }, 500);
    }

    const body = await c.req.json().catch(() => null);
    const provided = typeof body?.password === 'string' ? body.password : '';

    if (!timingSafeEqual(provided, expectedPassword)) {
      return c.json({ error: 'Invalid owner credentials.' }, 401);
    }

    const rawToken = generateToken();
    const tokenHash = await sha256Hex(rawToken);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 12 * 60 * 60 * 1000);

    await env.DB.prepare(
      `INSERT INTO admin_sessions (id, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?)`,
    )
      .bind(randomId('asess'), tokenHash, expiresAt.toISOString(), now.toISOString())
      .run();

    const signedCookie = await signValue(rawToken, getSigningSecret(env));
    setCookie(c, ADMIN_COOKIE, signedCookie, {
      httpOnly: true,
      sameSite: 'Lax',
      secure: isProdUrl(env, c.req.raw.url),
      path: '/',
      maxAge: 12 * 60 * 60,
    });

    return c.json({ authenticated: true });
  });

  app.post('/api/admin/logout', async (c) => {
    const env = getBindings(c);
    const cookieVal = getCookie(c, ADMIN_COOKIE);
    if (cookieVal) {
      const token = await verifySignedValue(cookieVal, getSigningSecret(env));
      if (token) {
        const tokenHash = await sha256Hex(token);
        await env.DB.prepare(`DELETE FROM admin_sessions WHERE token_hash = ?`)
          .bind(tokenHash)
          .run();
      }
    }
    deleteCookie(c, ADMIN_COOKIE, { path: '/' });
    return c.json({ ok: true });
  });

  app.get('/api/admin/me', async (c) => {
    const env = getBindings(c);
    const authed = await isAuthenticatedAdmin(
      env.DB,
      env,
      getCookie(c, ADMIN_COOKIE),
    );
    return c.json({ authenticated: authed });
  });

  app.get('/api/admin/orders', async (c) => {
    const env = getBindings(c);
    const authed = await isAuthenticatedAdmin(
      env.DB,
      env,
      getCookie(c, ADMIN_COOKIE),
    );
    if (!authed) return c.json({ error: 'Unauthorized' }, 401);

    const q = c.req.query('q')?.trim().toLowerCase() || '';
    const aesthetic = c.req.query('aesthetic') || '';
    const tier = c.req.query('tier') || '';
    const paymentStatus = c.req.query('paymentStatus') || '';
    const fulfillmentStatus = c.req.query('fulfillmentStatus') || '';
    const questionnaireStatus = c.req.query('questionnaireStatus') || '';

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (q) {
      conditions.push(`(LOWER(o.public_reference) LIKE ? OR LOWER(c.email) LIKE ?)`);
      params.push(`%${q}%`, `%${q}%`);
    }
    if (aesthetic) {
      conditions.push(`o.aesthetic = ?`);
      params.push(aesthetic);
    }
    if (tier) {
      conditions.push(`o.tier = ?`);
      params.push(tier);
    }
    if (paymentStatus) {
      conditions.push(`o.payment_status = ?`);
      params.push(paymentStatus);
    }
    if (fulfillmentStatus) {
      conditions.push(`o.fulfillment_status = ?`);
      params.push(fulfillmentStatus);
    }
    if (questionnaireStatus) {
      conditions.push(`COALESCE(q.completion_status, 'not_started') = ?`);
      params.push(questionnaireStatus);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `
      SELECT o.id, o.public_reference, o.aesthetic, o.tier, o.price_cents,
             o.payment_status, o.fulfillment_status, o.shipping_name, o.created_at, o.updated_at,
             c.email as customer_email,
             COALESCE(q.completion_status, 'not_started') as questionnaire_status
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      LEFT JOIN questionnaires q ON q.order_id = o.id
      ${whereSql}
      ORDER BY o.created_at DESC
      LIMIT 200
    `;

    const stmt = env.DB.prepare(sql);
    const bound = params.length > 0 ? stmt.bind(...params) : stmt;
    const { results } = await bound.all();
    return c.json({ orders: results });
  });

  app.get('/api/admin/orders/:id', async (c) => {
    const env = getBindings(c);
    const authed = await isAuthenticatedAdmin(
      env.DB,
      env,
      getCookie(c, ADMIN_COOKIE),
    );
    if (!authed) return c.json({ error: 'Unauthorized' }, 401);

    const id = c.req.param('id');
    const order = await env.DB.prepare(
      `SELECT o.*, c.email as customer_email, c.display_name as customer_name
       FROM orders o
       JOIN customers c ON o.customer_id = c.id
       WHERE o.id = ? OR o.public_reference = ?`,
    )
      .bind(id, id)
      .first<Record<string, unknown>>();

    if (!order) return c.json({ error: 'Order not found.' }, 404);

    const questionnaire = await env.DB.prepare(
      `SELECT * FROM questionnaires WHERE order_id = ?`,
    )
      .bind(order.id)
      .first<Record<string, unknown>>();

    const { results: notes } = await env.DB.prepare(
      `SELECT id, note, created_at FROM order_notes WHERE order_id = ? ORDER BY created_at DESC`,
    )
      .bind(order.id)
      .all();

    const { results: auditLog } = await env.DB.prepare(
      `SELECT id, actor, action, details_json, created_at FROM order_audit_log WHERE order_id = ? ORDER BY created_at DESC`,
    )
      .bind(order.id)
      .all();

    let linkedDoll: Record<string, unknown> | null = null;
    if (order.linked_doll_id) {
      linkedDoll = await env.DB.prepare(
        `SELECT id, name, skin_tone, hair_id, items_json FROM saved_dolls WHERE id = ?`,
      )
        .bind(order.linked_doll_id)
        .first<Record<string, unknown>>();
    }

    return c.json({
      order: {
        ...order,
        shippingAddress: order.shipping_address_json
          ? JSON.parse(String(order.shipping_address_json))
          : null,
      },
      questionnaire: questionnaire
        ? {
            ...questionnaire,
            favoriteColors: JSON.parse(
              String(questionnaire.favorite_colors_json || '[]'),
            ),
            substyles: JSON.parse(String(questionnaire.substyles_json || '[]')),
          }
        : null,
      linkedDoll: linkedDoll
        ? {
            ...linkedDoll,
            items: JSON.parse(String(linkedDoll.items_json || '{}')),
          }
        : null,
      notes,
      auditLog,
    });
  });

  const adminPatchSchema = z.object({
    fulfillmentStatus: z
      .enum([
        'awaiting_questionnaire',
        'ready_for_curation',
        'curating',
        'ready_to_ship',
        'shipped',
        'completed',
        'on_hold',
      ])
      .optional(),
    lockQuestionnaire: z.boolean().optional(),
  });

  app.patch('/api/admin/orders/:id', async (c) => {
    const env = getBindings(c);
    const authed = await isAuthenticatedAdmin(
      env.DB,
      env,
      getCookie(c, ADMIN_COOKIE),
    );
    if (!authed) return c.json({ error: 'Unauthorized' }, 401);

    const id = c.req.param('id');
    const order = await env.DB.prepare(`SELECT id, fulfillment_status FROM orders WHERE id = ?`)
      .bind(id)
      .first<{ id: string; fulfillment_status: string }>();
    if (!order) return c.json({ error: 'Order not found.' }, 404);

    const body = await c.req.json().catch(() => null);
    const parsed = adminPatchSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'Invalid admin update.' }, 400);
    }

    const now = new Date().toISOString();
    if (parsed.data.fulfillmentStatus) {
      if (!(parsed.data.fulfillmentStatus in FULFILLMENT_STATUS_LABELS)) {
        return c.json({ error: 'Invalid fulfillment status.' }, 400);
      }
      await env.DB.prepare(
        `UPDATE orders SET fulfillment_status = ?, updated_at = ? WHERE id = ?`,
      )
        .bind(parsed.data.fulfillmentStatus, now, order.id)
        .run();

      await env.DB.prepare(
        `INSERT INTO order_audit_log (id, order_id, actor, action, details_json, created_at)
         VALUES (?, ?, 'owner_admin', 'fulfillment_status_changed', ?, ?)`,
      )
        .bind(
          randomId('audit'),
          order.id,
          JSON.stringify({
            from: order.fulfillment_status,
            to: parsed.data.fulfillmentStatus,
          }),
          now,
        )
        .run();
    }

    if (parsed.data.lockQuestionnaire !== undefined) {
      await env.DB.prepare(
        `UPDATE questionnaires SET locked_at = ?, updated_at = ? WHERE order_id = ?`,
      )
        .bind(parsed.data.lockQuestionnaire ? now : null, now, order.id)
        .run();
    }

    return c.json({ ok: true });
  });

  app.post('/api/admin/orders/:id/notes', async (c) => {
    const env = getBindings(c);
    const authed = await isAuthenticatedAdmin(
      env.DB,
      env,
      getCookie(c, ADMIN_COOKIE),
    );
    if (!authed) return c.json({ error: 'Unauthorized' }, 401);

    const id = c.req.param('id');
    const order = await env.DB.prepare(`SELECT id FROM orders WHERE id = ?`)
      .bind(id)
      .first();
    if (!order) return c.json({ error: 'Order not found.' }, 404);

    const body = await c.req.json().catch(() => null);
    const note = typeof body?.note === 'string' ? body.note.trim() : '';
    if (!note || note.length > 1000) {
      return c.json({ error: 'Note must be between 1 and 1000 characters.' }, 400);
    }

    const now = new Date().toISOString();
    const noteId = randomId('note');
    await env.DB.prepare(
      `INSERT INTO order_notes (id, order_id, note, created_at) VALUES (?, ?, ?, ?)`,
    )
      .bind(noteId, id, note, now)
      .run();

    return c.json({ id: noteId, note, created_at: now }, 201);
  });

  return app;
}
