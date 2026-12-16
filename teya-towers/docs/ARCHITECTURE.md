# Teya Towers Phase 1 Proposed Architecture

## Technology baseline

- Mobile: React Native + Expo, JavaScript (not TypeScript).
- API: Java 21 + Spring Boot REST services.
- Persistence: PostgreSQL; idempotent `schema.sql` initialization, without a migration framework.
- Authentication: Spring Security and short-lived JWT access tokens, with a revocable refresh/session strategy to be selected during implementation.
- Mobile API client: Axios. Store credentials/tokens with Expo SecureStore, never ordinary async storage.
- Payments: manual UPI QR and owner-reviewed proof; no payment gateway.

## High-level architecture

```mermaid
flowchart LR
  M[Expo React Native app\nJavaScript] -->|HTTPS /api/v1| API[Spring Boot API]
  M -->|SecureStore token| M
  API --> SEC[Spring Security\nJWT + role authorization]
  SEC --> MOD[Application modules]
  MOD --> DB[(PostgreSQL)]
  MOD --> OBJ[Private object storage\nprovider TBD]
  PAY[Tenant UPI app] -->|external transfer| OWNER[Owner UPI account]
  M -->|payment proof| API
  JOB[Scheduled rent generator] --> MOD
  MOD --> OUT[Notification/outbox service]
  OUT --> CH[In-app / push / email / SMS\nchannels TBD]
  MOD --> OBS[Structured logs + metrics]
```

## Mobile-to-backend communication

The Expo client calls versioned JSON endpoints through a shared Axios client. Attach access token in an authorization header; centralize refresh/401 handling and API error mapping. Do not place credentials in URLs or log authorization/payment payloads. Use loading, empty, stale-data and retryable-error states. Treat server responses as authoritative; local optimistic updates may not invent or persist finance state. Upload files to private object storage through short-lived, scoped upload/download URLs returned by the API.

## Backend modules and package structure

Suggested Spring package layout:

```text
com.teyatowers
  config/              security, CORS, Jackson, scheduling, OpenAPI
  auth/                authentication, invitations, password lifecycle
  users/               Admin account management, profile
  property/            houses, assignments, rent history, deposits
  billing/             rent generation, rent records, additional charges
  payments/             QR settings, submissions, owner verification and history
  moveout/              requests, settlement, refunds
  maintenance/          physical requests and expenses
  support/              technical tickets and replies
  issues/               Admin app issue log
  notifications/        inbox, preferences and delivery adapters
  audit/                append-only important action records
  files/                upload authorization and metadata validation
  common/               error envelope, validation, IDs, clock, pagination
```

Modules own their business rules and repositories. Controllers validate transport shape, services enforce policy/transactions, and repositories persist. Avoid exposing JPA entities as API DTOs.

## Authentication and authorization

1. Login verifies a username, BCrypt password hash, and account state; return access token and refresh/session mechanism without exposing password hashes.
2. Spring Security validates JWT signature, issuer/audience/expiry and account status for every protected request.
3. Role checks guard endpoint actions (`ADMIN`, `OWNER`, `TENANT`). Data-level checks additionally scope tenant queries to the authenticated tenant and owner queries to this property.
4. Admin has technical/account authority only; Owner has property authority; Tenant has only own profile, assignment, billing, requests and tickets. UI hiding is convenience only.
5. Admin-created accounts receive a temporary password; tenants must change it after first sign-in. Admin password resets set a temporary password and require a change at next sign-in. Passwords use BCrypt and are never stored in plaintext.
6. Logout revokes refresh/session state; access-token revocation strategy and expiry remain implementation choices.

## Payment verification architecture

The tenant scans the owner's private QR code in an external UPI application, pays externally, and submits an image of the transaction. Submission starts as `PENDING`; only the owner can verify or reject it. A screenshot upload never changes rent. Approval and the rent balance update commit in one transaction. Rejections and verification actions remain in history. No gateway, autopay or mandate is used.

## File storage architecture

Keep payment screenshots and the owner QR image in a private Supabase Storage bucket. The API validates MIME/size, persists opaque randomized object keys, and issues short-lived signed URLs only after role and ownership checks. Do not store large blobs in PostgreSQL.

## Notification architecture

Commit important domain changes and notification/outbox events atomically. A dispatcher delivers configured channels and retries without rolling back the business operation. Store in-app notification records and read state. Delivery channel, user preferences and provider remain open. Do not send secrets or expose another tenant's data in notification text.

## Scheduled monthly rent generation

Spring scheduling (or a dedicated scheduler) runs in the property's configured time zone at the chosen schedule. Select applicable active assignment/rent-history terms, exclude periods after effective end date, and insert one `rent_records` row per assignment/month. Database unique constraint and idempotent insert protect overlapping runs and retries. Process bounded batches, log run ID/count/failures, alert on failed runs, and support safe rerun. Due date, proration, cutoff and deployment-wide single-run locking strategy must be finalized. In a multi-instance deployment use DB/advisory lock or distributed scheduler lock.

## Error handling and logging

Return a consistent JSON error envelope with stable code, safe message, field errors and request/correlation ID. Use appropriate HTTP codes; avoid leaking SQL, stack traces, secrets or whether unrelated accounts exist. Log structured events with actor ID (where appropriate), request ID, operation and result; redact credentials, JWTs, full payment payloads and unnecessary PII. Audit important owner actions separately from diagnostic logs. Monitor payment webhook failures, rent job failures, API errors and storage delivery failures.

## Security considerations

- Enforce TLS, strict CORS for known clients, input validation, output encoding and rate limits on login/reset/payment initiation.
- Apply least-privilege DB/service credentials; validate role plus resource ownership on every endpoint.
- Use prepared queries/ORM parameters; prevent IDOR by scoping object lookup to authenticated user/property.
- Store password hashes only; protect signing and Supabase service keys in managed secrets, never bundle them into the mobile app.
- Verify UPI payment proof manually; never treat screenshot upload as proof of approval.
- Protect uploads against malware/content spoofing, path traversal and public exposure.
- Keep financial and audit history immutable; use DB transactions for multi-row financial/property operations.
- Make scheduled generation, callbacks, retries and refund commands idempotent.
- Minimize device/OS diagnostic data and restrict Admin access; do not collect secrets in issue reports.
- Define backups, restore tests, retention, incident response and privacy policy before production.

