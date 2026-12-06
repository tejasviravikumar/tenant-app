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

Tenant credential and password-reset emails use Resend. Set `RESEND_API_KEY` and `EMAIL_FROM_ADDRESS` in `backend/.env` (the sender address must be verified with Resend). Never commit the API key. Tenant approval remains pending if the credential email cannot be sent.

Tenants submit move-out requests with `POST /api/v1/tenant/move-out-requests` using `{ "requestedDate": "YYYY-MM-DD", "reason": "..." }`. An active house assignment is required and the requested date must be at least 30 days away. The request is saved and each active Owner receives an in-app notification and a push attempt when a device is registered.

## React Native app connection

Set `VITE_API_BASE_URL` in `teya-towers/.env` to the base URL of this API (no `/api/v1` suffix). For local development, the mobile app allows HTTP so it can connect to the LAN backend; the phone and computer must be on a network that can reach each other. The app uses the virtual HTTPS origin `https://teya-towers.local`; it is already included in the development CORS origins. Production builds require HTTPS: set `APP_ENV=production` (or use the `production` EAS build profile), configure an HTTPS API URL, and rebuild the native app. After changing the embedded UI, run `npm run build:ui` from the `mobile` folder.

Create the Supabase bucket as **private** before enabling uploads. Keep the service role key only in the backend environment; it is never returned by an API. Supabase configuration may be omitted for local startup, but QR and proof upload/read requests will return `503` until storage is configured.

`schema.sql` creates missing tables and indexes idempotently and seeds only the five assignable houses: GF1, GF2, FF1, FF2, SF2. It migrates the former `GF` house code to `GF1` while retaining any assignments and their history. Use a PostgreSQL connection string from your database host and keep its credentials in the environment, not source control.

## Authentication

`POST /api/v1/auth/login` returns a short-lived bearer access token and a rotating refresh token. Send `Authorization: Bearer <accessToken>` on protected calls. Refresh at `POST /api/v1/auth/refresh`; logout at `POST /api/v1/auth/logout` revokes the current session. Initial owner/admin accounts are bootstrapped from environment settings. After bootstrap, only an authenticated Admin can create Tenant, Owner, or Admin accounts through `POST /api/v1/admin/users`; no public endpoint can grant a privileged role. New accounts must change their temporary password at first sign-in.

### Tenant account lifecycle

Admin-only account creation is `POST /api/v1/admin/users` with full name, email, phone, and role. New tenant accounts remain pending until the Owner approves them. The Owner approves a pending profile with `POST /api/v1/owner/property/tenants/{id}/approval`, supplying the house code and security deposit amount in INR. The amount is stored on the house assignment and shown to the tenant in Payment details. After approval, the API assigns the house, activates the tenant, creates an eight-character temporary password, and emails the sign-in email, password, and assigned house to the tenant. The tenant must choose a new password at first sign-in. Existing admin-only tenant maintenance routes remain available under `/api/v1/admin/tenants`.

Tenant OTP reset endpoints are `POST /api/v1/auth/password-reset-requests` with `{ "email": "..." }` and `POST /api/v1/auth/password-reset` with `{ "email": "...", "otp": "......", "newPassword": "..." }`. OTPs are hashed, expire after ten minutes, allow at most five verification attempts, and only one request per minute; requesting a new code invalidates older codes. Passwords must be at least 6 characters. OTP and tenant credential emails use the configured Resend provider and are never logged by the API.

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
