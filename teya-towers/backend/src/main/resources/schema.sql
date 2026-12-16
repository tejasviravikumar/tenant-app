CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('TENANT','OWNER','ADMIN')),
  username TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  password_hash TEXT,
  full_name TEXT NOT NULL,
  account_status TEXT NOT NULL CHECK (account_status IN ('INVITED','ACTIVE','DISABLED')),
  last_login_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (length(trim(email)) > 3),
  CHECK (length(trim(full_name)) > 0)
);
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_change_required BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS deleted_at TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS username TEXT;
UPDATE users
SET username = CASE
  WHEN phone IS NOT NULL AND length(trim(phone)) > 0 THEN trim(phone)
  ELSE 'user-' || lower(substr(id, 1, 8))
END
WHERE username IS NULL OR length(trim(username)) = 0;
ALTER TABLE users ALTER COLUMN username SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_username_normalized ON users (lower(username));
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_email_normalized ON users (lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_phone_normalized ON users (lower(phone)) WHERE phone IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_role_status ON users(role, account_status);

CREATE TABLE IF NOT EXISTS support_tickets (
  id TEXT PRIMARY KEY NOT NULL,
  requester_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  subject TEXT NOT NULL CHECK (length(trim(subject)) > 0 AND length(subject) <= 180),
  description TEXT NOT NULL CHECK (length(trim(description)) > 0 AND length(description) <= 4000),
  status TEXT NOT NULL CHECK (status IN ('OPEN','IN_PROGRESS','RESOLVED')),
  created_at TEXT NOT NULL
);
ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'GENERAL';
CREATE INDEX IF NOT EXISTS idx_support_tickets_created ON support_tickets(created_at DESC);

DROP TABLE IF EXISTS password_reset_otps;
DROP INDEX IF EXISTS uq_single_owner;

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
  house_code TEXT PRIMARY KEY NOT NULL CHECK (house_code IN ('GF1','GF2','FF1','FF2','SF2')),
  floor_label TEXT NOT NULL,
  position_label TEXT,
  created_at TEXT NOT NULL
);
ALTER TABLE houses DROP CONSTRAINT IF EXISTS houses_house_code_check;
ALTER TABLE houses DROP CONSTRAINT IF EXISTS ck_houses_catalog;
INSERT INTO houses(house_code, floor_label, position_label, created_at) VALUES
  ('GF1', 'Ground Floor', 'First house', '2026-01-01T00:00:00Z'),
  ('GF2', 'Ground Floor', 'Second house', '2026-01-01T00:00:00Z'),
  ('FF1', 'First Floor', 'First house', '2026-01-01T00:00:00Z'),
  ('FF2', 'First Floor', 'Second house', '2026-01-01T00:00:00Z'),
  ('SF2', 'Second Floor', 'Second house', '2026-01-01T00:00:00Z')
ON CONFLICT (house_code) DO NOTHING;

CREATE TABLE IF NOT EXISTS tenant_assignments (
  id TEXT PRIMARY KEY NOT NULL,
  house_code TEXT NOT NULL REFERENCES houses(house_code) ON DELETE RESTRICT,
  tenant_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  move_in_date TEXT NOT NULL,
  security_deposit_paise BIGINT NOT NULL DEFAULT 0 CHECK (security_deposit_paise >= 0),
  monthly_rent_paise BIGINT NOT NULL DEFAULT 0 CHECK (monthly_rent_paise >= 0),
  effective_end_date TEXT,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','ENDED')),
  created_at TEXT NOT NULL,
  CHECK (effective_end_date IS NULL OR effective_end_date >= move_in_date)
);
ALTER TABLE tenant_assignments ADD COLUMN IF NOT EXISTS security_deposit_paise BIGINT NOT NULL DEFAULT 0 CHECK (security_deposit_paise >= 0);
ALTER TABLE tenant_assignments ADD COLUMN IF NOT EXISTS monthly_rent_paise BIGINT NOT NULL DEFAULT 0 CHECK (monthly_rent_paise >= 0);
UPDATE tenant_assignments SET house_code = 'GF1' WHERE house_code = 'GF';
DELETE FROM houses WHERE house_code = 'GF';
ALTER TABLE houses ADD CONSTRAINT ck_houses_catalog CHECK (house_code IN ('GF1','GF2','FF1','FF2','SF2'));
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_assignment_per_house ON tenant_assignments(house_code) WHERE status = 'ACTIVE';
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_assignment_per_tenant ON tenant_assignments(tenant_user_id) WHERE status = 'ACTIVE';
CREATE INDEX IF NOT EXISTS idx_assignments_tenant_status ON tenant_assignments(tenant_user_id, status);

CREATE TABLE IF NOT EXISTS move_out_requests (
  id TEXT PRIMARY KEY NOT NULL,
  assignment_id TEXT NOT NULL REFERENCES tenant_assignments(id) ON DELETE RESTRICT,
  tenant_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  requested_date TEXT NOT NULL,
  reason TEXT CHECK (reason IS NULL OR length(reason) <= 1800),
  status TEXT NOT NULL CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_move_out_requests_tenant ON move_out_requests(tenant_user_id, created_at DESC);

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
ALTER TABLE rent_records ADD COLUMN IF NOT EXISTS maintenance_amount_paise INTEGER NOT NULL DEFAULT 0 CHECK (maintenance_amount_paise >= 0);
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
  active BOOLEAN NOT NULL DEFAULT TRUE,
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
