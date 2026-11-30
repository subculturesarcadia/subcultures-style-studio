# Implementation Status — Subcultures Style Studio

**Current Phase:** V1 MVP Complete (Phases 0–7 implemented, ready for Phase 8 owner review & launch configuration)  
**Date:** 2026-11-29

## Completed Requirements
- **Foundation & Architecture (Phase 0):** React 19 + Vite + TypeScript frontend, Hono backend (`workers/app.ts`) deployable to Cloudflare Workers + D1 (`migrations/0001_initial.sql`), plus local Node 24 `node:sqlite` D1-compatible dev server (`server/dev-server.ts`).
- **Three-Theme Visual Design System (Phase 1):** Y2K (default), Alternative, and Fairy Grunge / Earthy themes with distinct palettes, typography, cursors, textures, and lightweight reduced-motion-safe theme-switch transitions. Three-doll hero & compact emblem stay consistent across all themes.
- **Brand, Storefront & Policy Pages (Phase 1):** Homepage, Shop overview, dedicated `/shop/y2k`, `/shop/fairycore`, `/shop/alternative` pages with shared Mini (\$75), Small (\$95), Medium (\$175) tiers, real supplied editorial photography (`public/assets/editorial/`), one-of-a-kind & illustrative photo disclaimers, plus About, FAQ, Contact, Privacy, Terms, and Shipping/Returns pages.
- **Free Public Style Discovery Quiz (Phase 2):** Data-driven 8-question visual quiz (`shared/quizData.ts`) and pure scoring engine (`shared/quizScoring.ts`) supporting blended results and multi-substyle signals without forcing one rigid identity.
- **2D Dress-Up Game (Phase 3):** Original Bratz-inspired 2D fashion doll (`DollStage.tsx`) with 6 skin tones, 6 hairstyles, 31 clothing/shoe/accessory SVG layers (`public/game/`) in exact z-index alignment on a 400×760 canvas, mix-and-match across all three aesthetic closets, and automatic bonus closet unlock for verified paid bundle customers. No customer photo-to-game conversion exists.
- **Stripe Checkout & Order Records (Phase 4):** Server-side price lookup/validation, Stripe Checkout Session creation (plus local Stripe webhook test simulator when `STRIPE_SECRET_KEY` is unset), HMAC-SHA256 webhook verification with `stripe_events` idempotency, and order price snapshots.
- **Post-Purchase Personalization Questionnaire (Phase 5):** Top size + fit notes, free-text bottom size, multi-select favorite colors, open-ended dislikes/no-gos, masculine-to-feminine slider, aesthetic-specific substyles, optional saved doll attachment, draft save/resume, and secure Order Reference + Email OTP/magic-link return lookup.
- **Passwordless Customer Profiles & Saved Dolls (Phase 6):** Email OTP/magic-link verification, multiple saved dolls per email profile, saved quiz results, and strictly separate optional marketing opt-in.
- **Private Owner Admin (Phase 7):** Password-authenticated owner dashboard at `/admin` with order search/filtering (including incomplete questionnaires), full shipping & questionnaire review, linked doll preview, fulfillment status updates, questionnaire lock/unlock, private internal notes, and audit logging.

## Technical Decisions & Rationale
- **Backend Router:** Hono on Cloudflare Workers + D1 (`workers/app.ts`) paired with a local `node:sqlite` D1 adapter (`server/sqlite-d1-adapter.ts`) so the full stack runs locally with zero paid services.
- **Doll & Clothing Layers:** 400×760 SVG layers (`public/game/`) wired to `shared/gameCatalog.ts` so the owner's future offline PNG garment cutouts can drop into `assetPath` with zero UI rewrites.
- **Editorial Photography:** Web-optimized copies of the user's supplied reference photos placed in `public/assets/editorial/` while keeping `visual-asset-library/reference-image/` completely untouched.

## Environment Variables Required (Names Only)
- `PUBLIC_SITE_URL`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `ADMIN_PASSWORD`
- `SESSION_SIGNING_SECRET`
- `RESEND_API_KEY` (optional; logs to `email_outbox` when unset)
- `EMAIL_FROM`
- `LOCAL_DB_PATH` (local dev only)

## Database Migrations Completed
- `migrations/0001_initial.sql` (applied automatically on local dev startup; ready for `wrangler d1 migrations apply`)

## Owner Decisions Needed Before Live Launch (Blueprint Part X)
1. Confirm bundle pricing (\$75 / \$95 / \$175), free shipping scope, and supported regions.
2. Approve legal Privacy, Terms, and Shipping/Returns copy + sales tax setup in Stripe.
3. Confirm questionnaire completion deadline, reminder cadence, and free-size/XL fallback wording.
4. Set production secrets (`ADMIN_PASSWORD`, `SESSION_SIGNING_SECRET`, Stripe live keys, Resend API key) and create Cloudflare D1 database ID in `wrangler.toml`.
