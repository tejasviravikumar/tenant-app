PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('TENANT','OWNER','ADMIN')),
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  phone TEXT COLLATE NOCASE UNIQUE,
  password_hash TEXT,
  full_name TEXT NOT NULL,
  account_status TEXT NOT NULL CHECK (account_status IN ('INVITED','ACTIVE','DISABLED')),
  last_login_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (length(trim(email)) > 3),
  CHECK (length(trim(full_name)) > 0)
);
CREATE INDEX IF NOT EXISTS idx_users_role_status ON users(role, account_status);
CREATE UNIQUE INDEX IF NOT EXISTS uq_single_owner ON users(role) WHERE role = 'OWNER';

CREATE TABLE IF NOT EXISTS auth_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  refresh_token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  last_used_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_auth_sessions_user ON auth_sessions(user_id, revoked_at);

CREATE TABLE IF NOT EXISTS houses (
  house_code TEXT PRIMARY KEY NOT NULL CHECK (house_code IN ('GF','GF2','FF1','FF2','SF2')),
  floor_label TEXT NOT NULL,
  position_label TEXT,
  created_at TEXT NOT NULL
);
INSERT OR IGNORE INTO houses(house_code, floor_label, position_label, created_at) VALUES
  ('GF', 'Ground Floor', 'First house', '2026-01-01T00:00:00Z'),
  ('GF2', 'Ground Floor', 'Second house', '2026-01-01T00:00:00Z'),
  ('FF1', 'First Floor', 'First house', '2026-01-01T00:00:00Z'),
  ('FF2', 'First Floor', 'Second house', '2026-01-01T00:00:00Z'),
  ('SF2', 'Second Floor', 'Second house', '2026-01-01T00:00:00Z');

CREATE TABLE IF NOT EXISTS tenant_assignments (
  id TEXT PRIMARY KEY NOT NULL,
  house_code TEXT NOT NULL REFERENCES houses(house_code) ON DELETE RESTRICT,
  tenant_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  move_in_date TEXT NOT NULL,
  effective_end_date TEXT,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','ENDED')),
  created_at TEXT NOT NULL,
  CHECK (effective_end_date IS NULL OR effective_end_date >= move_in_date)
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_assignment_per_house ON tenant_assignments(house_code) WHERE status = 'ACTIVE';
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_assignment_per_tenant ON tenant_assignments(tenant_user_id) WHERE status = 'ACTIVE';
CREATE INDEX IF NOT EXISTS idx_assignments_tenant_status ON tenant_assignments(tenant_user_id, status);

CREATE TABLE IF NOT EXISTS rent_records (
  id TEXT PRIMARY KEY NOT NULL,
  assignment_id TEXT NOT NULL REFERENCES tenant_assignments(id) ON DELETE RESTRICT,
  billing_period TEXT NOT NULL,
  amount_due_paise INTEGER NOT NULL CHECK (amount_due_paise >= 0),
  amount_paid_paise INTEGER NOT NULL DEFAULT 0 CHECK (amount_paid_paise >= 0),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  due_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING','PAID','VOID')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (assignment_id, billing_period)
);
CREATE INDEX IF NOT EXISTS idx_rent_records_due ON rent_records(status, due_date);
CREATE INDEX IF NOT EXISTS idx_rent_records_assignment ON rent_records(assignment_id, billing_period DESC);

CREATE TABLE IF NOT EXISTS owner_payment_settings (
  singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
  owner_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  upi_id TEXT,
  qr_object_key TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS payment_submissions (
  id TEXT PRIMARY KEY NOT NULL,
  rent_record_id TEXT NOT NULL REFERENCES rent_records(id) ON DELETE RESTRICT,
  tenant_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  paid_on TEXT NOT NULL,
  proof_object_key TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING','VERIFIED','REJECTED')),
  submitted_at TEXT NOT NULL,
  reviewed_by_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  reviewed_at TEXT,
  owner_remarks TEXT,
  rejection_reason TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_pending_submission_per_rent ON payment_submissions(rent_record_id) WHERE status = 'PENDING';
CREATE UNIQUE INDEX IF NOT EXISTS uq_verified_submission_per_rent ON payment_submissions(rent_record_id) WHERE status = 'VERIFIED';
CREATE INDEX IF NOT EXISTS idx_payments_tenant_created ON payment_submissions(tenant_user_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_status_created ON payment_submissions(status, submitted_at DESC);

CREATE TABLE IF NOT EXISTS payment_verification_events (
  id TEXT PRIMARY KEY NOT NULL,
  payment_submission_id TEXT NOT NULL REFERENCES payment_submissions(id) ON DELETE RESTRICT,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  action TEXT NOT NULL CHECK (action IN ('SUBMITTED','VERIFIED','REJECTED')),
  remarks TEXT,
  occurred_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_payment_verification_events_submission ON payment_verification_events(payment_submission_id, occurred_at);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY NOT NULL,
  recipient_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  resource_type TEXT,
  resource_id TEXT,
  read_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_user_id, read_at, created_at DESC);

CREATE TABLE IF NOT EXISTS user_devices (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  expo_push_token TEXT NOT NULL UNIQUE,
  platform TEXT NOT NULL CHECK (platform IN ('IOS','ANDROID')),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_user_devices_active ON user_devices(user_id, active);

CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY NOT NULL,
  actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details_json TEXT NOT NULL DEFAULT '{}',
  occurred_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_events(entity_type, entity_id, occurred_at);
