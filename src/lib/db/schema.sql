PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  user_agent TEXT,
  ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS idx_sessions_admin ON sessions(admin_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket TEXT PRIMARY KEY,
  hits INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rate_limits_reset ON rate_limits(reset_at);

CREATE TABLE IF NOT EXISTS uploads (
  id TEXT PRIMARY KEY,
  stored_name TEXT NOT NULL UNIQUE,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('order', 'portrait', 'media')),
  is_public INTEGER NOT NULL DEFAULT 0 CHECK(is_public IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tracking_code TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL COLLATE NOCASE,
  phone TEXT NOT NULL,
  company TEXT,
  project_type TEXT NOT NULL,
  package_slug TEXT,
  budget TEXT NOT NULL,
  timeline TEXT,
  description TEXT NOT NULL,
  attachment_id TEXT REFERENCES uploads(id) ON DELETE SET NULL,
  locale TEXT NOT NULL DEFAULT 'fa' CHECK(locale IN ('fa', 'en')),
  status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'reviewing', 'quoted', 'in_progress', 'completed', 'cancelled')),
  public_note TEXT,
  admin_notes TEXT,
  email_status TEXT NOT NULL DEFAULT 'not_configured',
  sms_status TEXT NOT NULL DEFAULT 'not_configured',
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);

CREATE TABLE IF NOT EXISTS order_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT,
  actor TEXT NOT NULL DEFAULT 'system',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_order_events_order ON order_events(order_id, created_at);

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  title_fa TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_fa TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  description_fa TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  challenge_fa TEXT NOT NULL DEFAULT '',
  challenge_en TEXT NOT NULL DEFAULT '',
  solution_fa TEXT NOT NULL DEFAULT '',
  solution_en TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  year TEXT NOT NULL DEFAULT '',
  tags_json TEXT NOT NULL DEFAULT '[]',
  features_fa_json TEXT NOT NULL DEFAULT '[]',
  features_en_json TEXT NOT NULL DEFAULT '[]',
  stack_json TEXT NOT NULL DEFAULT '[]',
  is_sample INTEGER NOT NULL DEFAULT 1 CHECK(is_sample IN (0, 1)),
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK(is_featured IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_projects_public ON projects(is_published, sort_order);

CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT NOT NULL DEFAULT 'Code2',
  title_fa TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_fa TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  description_fa TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  features_fa_json TEXT NOT NULL DEFAULT '[]',
  features_en_json TEXT NOT NULL DEFAULT '[]',
  is_sample INTEGER NOT NULL DEFAULT 0 CHECK(is_sample IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_services_public ON services(is_published, sort_order);

CREATE TABLE IF NOT EXISTS packages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name_fa TEXT NOT NULL,
  name_en TEXT NOT NULL,
  tagline_fa TEXT NOT NULL,
  tagline_en TEXT NOT NULL,
  price_fa TEXT NOT NULL,
  price_en TEXT NOT NULL,
  unit_fa TEXT NOT NULL DEFAULT 'تومان',
  unit_en TEXT NOT NULL DEFAULT 'Toman',
  timeline_fa TEXT NOT NULL DEFAULT '',
  timeline_en TEXT NOT NULL DEFAULT '',
  features_fa_json TEXT NOT NULL DEFAULT '[]',
  features_en_json TEXT NOT NULL DEFAULT '[]',
  is_popular INTEGER NOT NULL DEFAULT 0 CHECK(is_popular IN (0, 1)),
  is_sample INTEGER NOT NULL DEFAULT 1 CHECK(is_sample IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_packages_public ON packages(is_published, sort_order);

CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title_fa TEXT NOT NULL,
  title_en TEXT NOT NULL,
  excerpt_fa TEXT NOT NULL,
  excerpt_en TEXT NOT NULL,
  content_fa TEXT NOT NULL,
  content_en TEXT NOT NULL,
  category_fa TEXT NOT NULL,
  category_en TEXT NOT NULL,
  cover_url TEXT NOT NULL DEFAULT '',
  read_minutes INTEGER NOT NULL DEFAULT 5,
  is_sample INTEGER NOT NULL DEFAULT 1 CHECK(is_sample IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  published_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_posts_public ON posts(is_published, published_at DESC);

CREATE TABLE IF NOT EXISTS testimonials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_name_fa TEXT NOT NULL,
  client_name_en TEXT NOT NULL,
  role_fa TEXT NOT NULL,
  role_en TEXT NOT NULL,
  quote_fa TEXT NOT NULL,
  quote_en TEXT NOT NULL,
  rating INTEGER CHECK(rating BETWEEN 1 AND 5),
  initials TEXT NOT NULL DEFAULT 'SA',
  is_sample INTEGER NOT NULL DEFAULT 1 CHECK(is_sample IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_testimonials_public ON testimonials(is_published, sort_order);

CREATE TABLE IF NOT EXISTS faqs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_fa TEXT NOT NULL,
  question_en TEXT NOT NULL,
  answer_fa TEXT NOT NULL,
  answer_en TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK(is_published IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_faqs_public ON faqs(is_published, sort_order);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);

INSERT OR IGNORE INTO schema_migrations (version) VALUES (1);
