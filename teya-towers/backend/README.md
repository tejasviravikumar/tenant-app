# Teya Towers API

Spring Boot API for the Teya Towers manual UPI payment workflow. The API uses PostgreSQL for application data and private Supabase Storage for the owner's QR image and tenant payment proofs. It does not use Flyway, payment gateways, subscriptions, autopay, or mandates.

## Run locally

Requirements: Java 21 and Maven 3.9 or newer.

Edit the existing `.env` file in this `backend` folder and replace the database and secret placeholders. The backend loads it when you start the server from this folder:

```powershell
# Confirm backend/.env contains your PostgreSQL URL and credentials.
mvn spring-boot:run
```

Paste your database URL into `teya-towers/backend/.env`, on the `DATABASE_URL=...` line. Put its username and password on the `DATABASE_USERNAME` and `DATABASE_PASSWORD` lines. In production, set these as host environment variables instead of committing `.env`. Use JDBC format, for example `jdbc:postgresql://HOST:5432/DATABASE?sslmode=require`.

## Render Docker deployment

Create a Docker Web Service for this repository with root directory `teya-towers/backend` and Dockerfile path `Dockerfile`. The Dockerfile builds the single-module Maven application with Java 21 and runs Maven's test-enabled `package` goal, then runs the executable JAR on Eclipse Temurin 21. The `render` Spring profile is selected by the image; Render's `PORT` is used when supplied and defaults to `10000`. Do not set native Node.js build or start commands for this backend.

Add these variables to the Render service's Environment page. Do not copy `.env` into the image or commit it.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Supabase PostgreSQL JDBC URL, e.g. `jdbc:postgresql://HOST:5432/postgres?sslmode=require` |
| `DATABASE_USERNAME` | Yes | Supabase PostgreSQL username |
| `DATABASE_PASSWORD` | Yes | Supabase PostgreSQL password |
| `JWT_SECRET` | Yes | At least 32 UTF-8 bytes; used to sign access tokens |
| `CORS_ALLOWED_ORIGINS` | Yes | Comma-separated exact HTTPS origins for the deployed frontend |
| `SUPABASE_URL` | Yes | Supabase project URL for private file storage |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side key for private Supabase Storage; never expose to the frontend |
| `SUPABASE_STORAGE_BUCKET` | No | Private storage bucket; defaults to `teya-towers-private` |
| `BOOTSTRAP_OWNER_EMAIL`, `BOOTSTRAP_OWNER_USERNAME`, `BOOTSTRAP_OWNER_NAME`, `BOOTSTRAP_OWNER_PASSWORD` | For initial owner | Set all four together to bootstrap an owner; password must be at least 6 characters |
| `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_USERNAME`, `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_PASSWORD` | For initial admin | Set all four together to bootstrap an admin; password must be at least 6 characters |
| `EXPO_PUSH_ENABLED` | No | Defaults to `true`; controls Expo push attempts when a device is registered |

The app exposes `GET /actuator/health` for Render health checks. The current project does not use Flyway; it initializes the database with `schema.sql` on every startup (`spring.sql.init.mode: always`). Review that script's idempotent schema and house-code migration against the production database before the first deploy.

Authentication does not use an email, SMTP server, OTP, or external messaging provider. Email addresses remain contact/profile data only. Bootstrap users sign in with their configured username; if omitted, the email's local part is used. Admin-created accounts receive a generated temporary password in the account-creation response, and an Admin can reset a tenant password to a new temporary password. Share temporary credentials securely; the user must change the password at next sign-in.

Tenants submit move-out requests with `POST /api/v1/tenant/move-out-requests` using `{ "requestedDate": "YYYY-MM-DD", "reason": "..." }`. An active house assignment is required and the requested date must be at least 30 days away. The request is saved and each active Owner receives an in-app notification and a push attempt when a device is registered.

## React Native app connection

Set `VITE_API_BASE_URL` in `teya-towers/.env` to the base URL of this API (no `/api/v1` suffix). For local development, the mobile app allows HTTP so it can connect to the LAN backend; the phone and computer must be on a network that can reach each other. The app uses the virtual HTTPS origin `https://teya-towers.local`; it is already included in the development CORS origins. Production builds require HTTPS: set `APP_ENV=production` (or use the `production` EAS build profile), configure an HTTPS API URL, and rebuild the native app. After changing the embedded UI, run `npm run build:ui` from the `mobile` folder.

Create the Supabase bucket as **private** before enabling uploads. Keep the service role key only in the backend environment; it is never returned by an API. Supabase configuration may be omitted for local startup, but QR and proof upload/read requests will return `503` until storage is configured.

`schema.sql` creates missing tables and indexes idempotently and seeds only the five assignable houses: GF1, GF2, FF1, FF2, SF2. It migrates the former `GF` house code to `GF1` while retaining any assignments and their history. Use a PostgreSQL connection string from your database host and keep its credentials in the environment, not source control.

## Authentication

`POST /api/v1/auth/login` accepts `{ "username": "...", "password": "..." }` and returns a short-lived bearer access token and a rotating refresh token. Send `Authorization: Bearer <accessToken>` on protected calls. Refresh at `POST /api/v1/auth/refresh`; logout at `POST /api/v1/auth/logout` revokes the current session. Initial owner/admin accounts are bootstrapped from environment settings. After bootstrap, only an authenticated Admin can create Tenant, Owner, or Admin accounts through `POST /api/v1/admin/users`; no public endpoint can grant a privileged role. New accounts must change their temporary password at first sign-in. Passwords are stored as BCrypt hashes.

### Tenant account lifecycle

Admin-only account creation is `POST /api/v1/admin/users` with username, full name, contact email, phone, and role. It returns a generated temporary password for the Admin to share securely. New tenant accounts remain pending until the Owner approves them. The Owner approves a pending profile with `POST /api/v1/owner/property/tenants/{id}/approval`, supplying the house code and security deposit amount in INR. Approval assigns the house and activates the tenant independently of sign-in credentials or messaging. The tenant must choose a new password at first sign-in. Admins can reset a tenant password through `POST /api/v1/admin/tenants/{id}/temporary-password`; the response contains a new temporary password and the tenant must change it at next sign-in. Passwords must be at least 6 characters.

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

Every proof starts as `PENDING`. Upload never changes rent. The API returns an expected review time of 1–2 days, which is not automatic approval. Only an owner can make a one-time `VERIFIED` or `REJECTED` decision. Approval and marking the rent record paid happen in one PostgreSQL transaction. Rejections retain the proof, reason, submission record, and audit event. The owner and tenant receive in-app notifications; an Expo push is attempted after the database transaction commits when a device token is registered.

Each submission must match the full current outstanding balance for its rent record. A partial unique index permits only one pending and one verified submission for each rent obligation; rejected submissions remain in history and can be followed by a new submission. Amounts are stored as integer paise.

Payment proof and QR objects are private. The API issues signed read URLs valid for 60 seconds and never returns storage object keys or the service role key. Tenant proof lookup is scoped to the authenticated tenant.

## Data setup status

This payment slice expects active tenant accounts, active house assignments, and rent records to exist in PostgreSQL. The first backend phase provides owner/admin bootstrap accounts and the payment schema; tenant account management, house assignment, and monthly rent generation APIs are not part of this payment slice yet. The tenant payment screen will show no rent choices until those records are provisioned by the next backend phase.

## Verification

Run the backend test suite with `mvn test`. Tests use mocks for storage and push delivery, so they do not require Supabase credentials or send real notifications.
