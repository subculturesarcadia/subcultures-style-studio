-- Subcultures Style Studio — Initial D1 Schema (v1)

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT,
  email_verified_at TEXT,
  marketing_consent INTEGER NOT NULL DEFAULT 0,
  marketing_consent_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);

CREATE TABLE IF NOT EXISTS email_tokens (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  purpose TEXT NOT NULL, -- 'profile_access' | 'order_lookup'
  order_reference TEXT,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_email_tokens_email ON email_tokens(email);
CREATE INDEX IF NOT EXISTS idx_email_tokens_token_hash ON email_tokens(token_hash);

CREATE TABLE IF NOT EXISTS customer_sessions (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_customer_sessions_token ON customer_sessions(token_hash);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  aesthetic TEXT NOT NULL, -- 'y2k' | 'fairycore' | 'alternative'
  tier TEXT NOT NULL, -- 'mini' | 'small' | 'medium'
  clothing_count INTEGER NOT NULL,
  accessory_count INTEGER NOT NULL,
  price_cents INTEGER NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  UNIQUE(aesthetic, tier)
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  public_reference TEXT NOT NULL UNIQUE,
  customer_id TEXT NOT NULL,
  stripe_session_id TEXT UNIQUE,
  stripe_payment_intent_id TEXT,
  aesthetic TEXT NOT NULL,
  tier TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'
  fulfillment_status TEXT NOT NULL DEFAULT 'awaiting_questionnaire', -- 'awaiting_questionnaire' | 'ready_for_curation' | 'curating' | 'ready_to_ship' | 'shipped' | 'completed' | 'on_hold'
  shipping_name TEXT,
  shipping_address_json TEXT,
  linked_doll_id TEXT,
  linked_quiz_result_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE INDEX IF NOT EXISTS idx_orders_public_ref ON orders(public_reference);
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_stripe_session ON orders(stripe_session_id);

CREATE TABLE IF NOT EXISTS stripe_events (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  processed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS questionnaires (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE,
  customer_id TEXT NOT NULL,
  top_size TEXT,
  top_size_notes TEXT,
  bottom_size TEXT,
  favorite_colors_json TEXT NOT NULL DEFAULT '[]',
  dislikes_nogos TEXT,
  masc_fem_score INTEGER NOT NULL DEFAULT 50,
  substyles_json TEXT NOT NULL DEFAULT '[]',
  additional_notes TEXT,
  completion_status TEXT NOT NULL DEFAULT 'not_started', -- 'not_started' | 'in_progress' | 'completed'
  submitted_at TEXT,
  locked_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS order_notes (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  note TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_audit_log (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  details_json TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS quiz_results (
  id TEXT PRIMARY KEY,
  customer_id TEXT,
  primary_aesthetic TEXT NOT NULL,
  scores_json TEXT NOT NULL,
  substyle_tags_json TEXT NOT NULL,
  answers_json TEXT NOT NULL,
  quiz_version TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS saved_dolls (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  name TEXT NOT NULL,
  skin_tone TEXT NOT NULL,
  hair_id TEXT NOT NULL,
  items_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_saved_dolls_customer ON saved_dolls(customer_id);

CREATE TABLE IF NOT EXISTS email_outbox (
  id TEXT PRIMARY KEY,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body_text TEXT NOT NULL,
  provider_status TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Seed canonical product catalog (same tiers and pricing across all 3 aesthetics)
INSERT OR IGNORE INTO products (id, aesthetic, tier, clothing_count, accessory_count, price_cents, active) VALUES
  ('y2k-mini', 'y2k', 'mini', 2, 1, 7500, 1),
  ('y2k-small', 'y2k', 'small', 3, 1, 9500, 1),
  ('y2k-medium', 'y2k', 'medium', 5, 1, 17500, 1),
  ('fairycore-mini', 'fairycore', 'mini', 2, 1, 7500, 1),
  ('fairycore-small', 'fairycore', 'small', 3, 1, 9500, 1),
  ('fairycore-medium', 'fairycore', 'medium', 5, 1, 17500, 1),
  ('alternative-mini', 'alternative', 'mini', 2, 1, 7500, 1),
  ('alternative-small', 'alternative', 'small', 3, 1, 9500, 1),
  ('alternative-medium', 'alternative', 'medium', 5, 1, 17500, 1);
