CREATE TABLE houses (
  house_code VARCHAR(8) PRIMARY KEY,
  floor_label VARCHAR(80) NOT NULL,
  position_label VARCHAR(80),
  created_at VARCHAR(40) NOT NULL
);
INSERT INTO houses (house_code, floor_label, position_label, created_at) VALUES
  ('GF1', 'Ground Floor', 'First house', '2026-01-01T00:00:00Z'),
  ('GF2', 'Ground Floor', 'Second house', '2026-01-01T00:00:00Z'),
  ('FF1', 'First Floor', 'First house', '2026-01-01T00:00:00Z'),
  ('FF2', 'First Floor', 'Second house', '2026-01-01T00:00:00Z'),
  ('SF2', 'Second Floor', 'Second house', '2026-01-01T00:00:00Z');

CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY, role VARCHAR(20) NOT NULL, email VARCHAR(320) NOT NULL UNIQUE,
  phone VARCHAR(32), password_hash VARCHAR(255), full_name VARCHAR(200) NOT NULL,
  account_status VARCHAR(20) NOT NULL, last_login_at VARCHAR(40), created_at VARCHAR(40) NOT NULL,
  updated_at VARCHAR(40) NOT NULL, password_change_required BOOLEAN NOT NULL DEFAULT FALSE, deleted_at VARCHAR(40)
);
CREATE TABLE auth_sessions (
  id VARCHAR(36) PRIMARY KEY, user_id VARCHAR(36) NOT NULL, refresh_token_hash VARCHAR(64) NOT NULL UNIQUE,
  expires_at VARCHAR(40) NOT NULL, revoked_at VARCHAR(40), last_used_at VARCHAR(40) NOT NULL, created_at VARCHAR(40) NOT NULL
);
CREATE TABLE password_reset_otps (
  id VARCHAR(36) PRIMARY KEY, user_id VARCHAR(36) NOT NULL, otp_hash VARCHAR(64) NOT NULL,
  expires_at VARCHAR(40) NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, consumed_at VARCHAR(40), created_at VARCHAR(40) NOT NULL
);

CREATE TABLE payment_submissions (
  id VARCHAR(36) PRIMARY KEY,
  amount_paise BIGINT NOT NULL,
  created_at VARCHAR(40) NOT NULL,
  owner_remarks VARCHAR(2000),
  paid_on VARCHAR(10) NOT NULL,
  proof_object_key VARCHAR(512) NOT NULL,
  rejection_reason VARCHAR(2000),
  rent_record_id VARCHAR(36) NOT NULL,
  reviewed_at VARCHAR(40),
  reviewed_by_user_id VARCHAR(36),
  status VARCHAR(12) NOT NULL,
  submitted_at VARCHAR(40) NOT NULL,
  tenant_user_id VARCHAR(36) NOT NULL,
  updated_at VARCHAR(40) NOT NULL
);

CREATE TABLE support_tickets (
  id VARCHAR(36) PRIMARY KEY,
  requester_user_id VARCHAR(36) NOT NULL,
  subject VARCHAR(180) NOT NULL,
  description VARCHAR(4000) NOT NULL,
  status VARCHAR(20) NOT NULL,
  created_at VARCHAR(40) NOT NULL
);
