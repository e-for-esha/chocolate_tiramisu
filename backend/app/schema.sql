-- Money is stored as whole taka (BDT) and whole dollars (USD), matching the storefront prices.

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'staff', 'admin')),
  phone TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  address_recipient TEXT NOT NULL DEFAULT '',
  address_zone_id TEXT NOT NULL DEFAULT '',
  address_window_id TEXT NOT NULL DEFAULT '',
  address_street TEXT NOT NULL DEFAULT '',
  address_instructions TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS password_resets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  edition TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL CHECK (category IN ('tins', 'cakes', 'flights')),
  description TEXT NOT NULL DEFAULT '',
  weight TEXT NOT NULL DEFAULT '',
  portion TEXT NOT NULL CHECK (portion IN ('individual', 'shareable', 'ceremonial')),
  flavor_notes TEXT NOT NULL DEFAULT '[]',  -- JSON array
  dietary TEXT NOT NULL DEFAULT '[]',       -- JSON array
  badge TEXT,
  badge_type TEXT,
  image_url TEXT NOT NULL DEFAULT '',
  price_bdt INTEGER NOT NULL CHECK (price_bdt >= 0),
  price_usd INTEGER NOT NULL CHECK (price_usd >= 0),
  rating REAL NOT NULL DEFAULT 0,
  reviews INTEGER NOT NULL DEFAULT 0,
  is_featured INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS box_sizes (
  size INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price_bdt INTEGER NOT NULL,
  price_usd INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS box_flavors (
  name TEXT PRIMARY KEY,
  note TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '#241913',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS ribbons (
  color TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS vouchers (
  code TEXT PRIMARY KEY COLLATE NOCASE,
  type TEXT NOT NULL CHECK (type IN ('percent', 'fixed')),
  percent INTEGER NOT NULL DEFAULT 0,
  amount_bdt INTEGER NOT NULL DEFAULT 0,
  amount_usd INTEGER NOT NULL DEFAULT 0,
  min_subtotal_bdt INTEGER NOT NULL DEFAULT 0,
  starts_at TEXT,
  ends_at TEXT,
  max_uses INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS delivery_zones (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  service TEXT NOT NULL DEFAULT '',
  fee_bdt INTEGER NOT NULL,
  fee_usd INTEGER NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS time_windows (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  subtext TEXT NOT NULL DEFAULT '',
  capacity INTEGER NOT NULL DEFAULT 20,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- Per-date overrides: a different capacity for one window, or a blocked day (window_id NULL)
CREATE TABLE IF NOT EXISTS slot_overrides (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  window_id TEXT REFERENCES time_windows(id),
  capacity INTEGER,
  blocked INTEGER NOT NULL DEFAULT 0,
  UNIQUE (date, window_id)
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS carts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  gift_note TEXT NOT NULL DEFAULT '',
  ribbon_color TEXT NOT NULL DEFAULT '#241913',
  voucher_code TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS cart_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cart_id INTEGER NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES products(id),
  box_config TEXT,  -- JSON for custom tasting boxes (product_id NULL)
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20)
);

CREATE TABLE IF NOT EXISTS wishlist (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  number TEXT NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  session_token TEXT NOT NULL,
  email TEXT NOT NULL COLLATE NOCASE,
  phone TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  zone_id TEXT NOT NULL,
  zone_name TEXT NOT NULL,
  address TEXT NOT NULL,
  instructions TEXT NOT NULL DEFAULT '',
  delivery_date TEXT NOT NULL,
  window_id TEXT NOT NULL,
  window_label TEXT NOT NULL,
  subtotal_bdt INTEGER NOT NULL,
  subtotal_usd INTEGER NOT NULL,
  discount_bdt INTEGER NOT NULL DEFAULT 0,
  discount_usd INTEGER NOT NULL DEFAULT 0,
  delivery_fee_bdt INTEGER NOT NULL,
  delivery_fee_usd INTEGER NOT NULL,
  total_bdt INTEGER NOT NULL,
  total_usd INTEGER NOT NULL,
  voucher_code TEXT,
  gift_note TEXT NOT NULL DEFAULT '',
  ribbon_color TEXT NOT NULL DEFAULT '#241913',
  payment_method TEXT NOT NULL CHECK (payment_method IN ('bKash', 'COD')),
  payment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending', 'paid', 'failed', 'due_on_delivery', 'refunded')),
  status TEXT NOT NULL DEFAULT 'placed'
    CHECK (status IN ('placed', 'confirmed', 'in_production', 'dispatched', 'delivered', 'payment_failed', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_slot ON orders (delivery_date, window_id, status);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders (user_id);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT,
  name TEXT NOT NULL,
  price_bdt INTEGER NOT NULL,
  price_usd INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  box_config TEXT
);

CREATE TABLE IF NOT EXISTS order_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  actor TEXT NOT NULL DEFAULT 'system',
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- Simulated bKash sessions. The PIN is never stored.
CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  method TEXT NOT NULL DEFAULT 'bKash',
  step TEXT NOT NULL DEFAULT 'wallet' CHECK (step IN ('wallet', 'otp', 'pin', 'paid', 'failed')),
  wallet_masked TEXT,
  wallet_last TEXT,
  otp TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,  -- wrong OTP / PIN entries
  trx_id TEXT UNIQUE,
  amount_bdt INTEGER NOT NULL,
  failure_reason TEXT,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Simulated email/SMS: nothing is sent, everything lands here
CREATE TABLE IF NOT EXISTS outbox (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL CHECK (channel IN ('email', 'sms')),
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
