# Teya Towers API

Spring Boot API for the Teya Towers manual UPI payment workflow. The API uses SQLite for application data and private Supabase Storage for the owner's QR image and tenant payment proofs. It does not use Flyway, payment gateways, subscriptions, autopay, or mandates.

## Run locally

Requirements: Java 21 and Maven 3.9 or newer.

Set these environment variables before starting the API:

```powershell
$env:JWT_SECRET = "replace-with-at-least-32-random-characters"
$env:BOOTSTRAP_OWNER_EMAIL = "owner@example.com"
$env:BOOTSTRAP_OWNER_NAME = "House Owner"
$env:BOOTSTRAP_OWNER_PASSWORD = "use-a-long-unique-password"
$env:BOOTSTRAP_ADMIN_EMAIL = "admin@example.com"
$env:BOOTSTRAP_ADMIN_NAME = "Administrator"
$env:BOOTSTRAP_ADMIN_PASSWORD = "use-another-long-unique-password"
$env:SUPABASE_URL = "https://your-project.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY = "server-side-secret"
$env:SUPABASE_STORAGE_BUCKET = "teya-towers-private"
$env:EXPO_PUSH_ENABLED = "true"
mvn spring-boot:run
```

Create the Supabase bucket as **private** before enabling uploads. Keep the service role key only in the backend environment; it is never returned by an API. Supabase configuration may be omitted for local startup, but QR and proof upload/read requests will return `503` until storage is configured.

SQLite defaults to `./teya-towers.db`. `schema.sql` creates the schema idempotently and seeds only the five assignable houses: GF, GF2, FF1, FF2, SF2. Set `DATABASE_URL` to another SQLite JDBC URL when needed. Back up the database file and its WAL files while the API is stopped.

SQLite requires a persistent disk. Render Free uses an ephemeral filesystem, so the default database file would be lost on restart or redeploy. Keep the database on a host with persistent disk if the deployment must remain SQLite; the app does not silently switch to PostgreSQL.

## Authentication

`POST /api/v1/auth/login` returns a short-lived bearer access token and a rotating refresh token. Send `Authorization: Bearer <accessToken>` on protected calls. Refresh at `POST /api/v1/auth/refresh`; logout at `POST /api/v1/auth/logout` revokes the current session. Bootstrap owner/admin accounts are created only from environment settings. No public endpoint can grant a privileged role.

## Payment API

All payment routes require authentication and enforce tenant/owner roles on the server.

| Method and route | Role | Purpose |
| --- | --- | --- |
| `GET /api/v1/tenant/payments` | Tenant | Owner QR code, that tenant's outstanding rent records, and that tenant's submission history/status/remarks |
| `POST /api/v1/tenant/payments/submissions` | Tenant | Multipart fields `rentRecordId`, `amount`, `paidOn` (`YYYY-MM-DD`), and `proof` (PNG/JPEG/WebP) |
| `GET /api/v1/tenant/payments/{id}/proof-url` | Tenant | Short-lived URL for only the signed-in tenant's own proof |
| `GET /api/v1/owner/payments/qr-code` | Owner | Current QR image URL and UPI ID |
| `POST /api/v1/owner/payments/qr-code` | Owner | Multipart fields `image` and optional `upiId`; creates or replaces the private QR |
| `GET /api/v1/owner/payments?status=PENDING` | Owner | Pending submissions by default; supports `VERIFIED`, `REJECTED`, and `ALL` |
| `GET /api/v1/owner/payments/{id}/proof-url` | Owner | Short-lived proof URL for owner review |
| `POST /api/v1/owner/payments/{id}/verification` | Owner | JSON `{ "decision": "VERIFIED", "remarks": "..." }` or `{ "decision": "REJECTED", "rejectionReason": "..." }` |
| `GET /api/v1/owner/payments/{id}/verification-history` | Owner | Submission and owner verification audit events |

Every proof starts as `PENDING`. Upload never changes rent. The API returns an expected review time of 1–2 days, which is not automatic approval. Only an owner can make a one-time `VERIFIED` or `REJECTED` decision. Approval and marking the rent record paid happen in one SQLite transaction. Rejections retain the proof, reason, submission record, and audit event. The owner and tenant receive in-app notifications; an Expo push is attempted after the database transaction commits when a device token is registered.

Each submission must match the full current outstanding balance for its rent record. A partial unique index permits only one pending and one verified submission for each rent obligation; rejected submissions remain in history and can be followed by a new submission. Amounts are stored as integer paise.

Payment proof and QR objects are private. The API issues signed read URLs valid for 60 seconds and never returns storage object keys or the service role key. Tenant proof lookup is scoped to the authenticated tenant.

## Data setup status

This payment slice expects active tenant accounts, active house assignments, and rent records to exist in SQLite. The first backend phase provides owner/admin bootstrap accounts and the payment schema; tenant account management, house assignment, and monthly rent generation APIs are not part of this payment slice yet. The tenant payment screen will show no rent choices until those records are provisioned by the next backend phase.

## Verification

Run the backend test suite with `mvn test`. Tests use mocks for storage and push delivery, so they do not require Supabase credentials or send real notifications.
