# Teya Towers Phase 1 PostgreSQL Database Design

## Conventions

PostgreSQL 16+ is a proposed target; confirm deployment version. Use UUID primary keys (`gen_random_uuid()`), `timestamptz` in UTC, `date` for calendar dates, `numeric(12,2)` for currency amounts (currency decision remains open), and `text`/bounded `varchar` for strings. Every table has `created_at timestamptz NOT NULL DEFAULT now()` and, when mutable, `updated_at timestamptz NOT NULL DEFAULT now()` unless listed otherwise. `NOT NULL` is explicit below; other columns are nullable. Never store plaintext passwords, gateway secrets, raw card data or bearer tokens.

The schema is a logical Phase 1 design; Flyway migrations are not part of this documentation task. Enumerated values can be PostgreSQL enums or constrained `text`; use constrained text initially if status evolution is expected.

## Entities and columns

### users

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| role | varchar(20) | no | CHECK in `ADMIN`, `OWNER`, `TENANT` |
| email | varchar(320) | no | Unique on normalized lowercase email |
| phone | varchar(32) | yes | Unique when present after normalization |
| password_hash | text | yes | Null for invitation until activation |
| full_name | varchar(200) | no | |
| account_status | varchar(20) | no | CHECK proposed `INVITED`, `ACTIVE`, `DISABLED` |
| email_verified_at | timestamptz | yes | |
| phone_verified_at | timestamptz | yes | |
| invited_by_user_id | uuid | yes | FK users(id), Admin creator |
| activated_at | timestamptz | yes | |
| last_login_at | timestamptz | yes | |
| created_at, updated_at | timestamptz | no | |

Indexes: unique `lower(email)`; partial unique normalized phone where not null; `(role, account_status)`; `(created_at DESC)`. Relationships: one user has 0..N tenant assignments over history; requester/actor references from operational records.

### houses

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| house_code | varchar(8) | no | UNIQUE and CHECK in `GF1`,`GF2`,`FF1`,`FF2`,`SF2` |
| floor_label | varchar(80) | no | |
| position_label | varchar(80) | yes | |
| created_at, updated_at | timestamptz | no | |

Seed exactly the five confirmed codes. Occupancy is derived from active assignments to prevent divergent state. Index `house_code` (unique).

### tenant_assignments

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| house_id | uuid | no | FK houses(id) RESTRICT |
| tenant_user_id | uuid | no | FK users(id) RESTRICT; role must be TENANT (service invariant) |
| assigned_by_user_id | uuid | no | FK users(id) RESTRICT |
| move_in_date | date | no | |
| effective_end_date | date | yes | Set at completion; `>= move_in_date` |
| assignment_status | varchar(20) | no | CHECK proposed `ACTIVE`,`ENDED` |
| created_at, updated_at | timestamptz | no | |

Partial unique index on `house_id WHERE assignment_status='ACTIVE'`; partial unique index on `tenant_user_id WHERE assignment_status='ACTIVE'` (proposed one-active-house default; confirm in `OPEN_DECISIONS.md`). Index `(tenant_user_id, move_in_date DESC)`. Effective end and status must transition atomically.

### rent_history

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| house_id | uuid | no | FK houses(id) RESTRICT |
| assignment_id | uuid | yes | FK tenant_assignments(id) RESTRICT; null for initial property-level term only if needed |
| monthly_amount | numeric(12,2) | no | CHECK `>= 0` |
| currency | char(3) | no | Proposed ISO currency; confirm currency |
| effective_from | date | no | |
| effective_to | date | yes | Exclusive end; `> effective_from` |
| created_by_user_id | uuid | no | FK users(id) RESTRICT |
| created_at | timestamptz | no | |

Index `(house_id,effective_from DESC)` and `(assignment_id,effective_from DESC)`. Prevent overlapping effective periods for the same house/assignment with an exclusion constraint or transactional service validation. Old terms are immutable. The active applicable rent is selected for generating future rent records.

### security_deposits

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| assignment_id | uuid | no | FK tenant_assignments(id) RESTRICT, UNIQUE |
| amount | numeric(12,2) | no | CHECK `>= 0` |
| currency | char(3) | no | |
| collection_status | varchar(20) | no | Proposed `UNCONFIRMED`,`COLLECTED`,`PARTIAL`,`NOT_COLLECTED` |
| collected_amount | numeric(12,2) | yes | CHECK `>= 0` |
| collected_at | timestamptz | yes | |
| notes | text | yes | |
| created_by_user_id | uuid | no | FK users(id) RESTRICT |
| created_at, updated_at | timestamptz | no | |

The entered amount is confirmed requirement; collection status/details are provisional pending decision. Index on collection status.

### rent_records

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| assignment_id | uuid | no | FK tenant_assignments(id) RESTRICT |
| rent_history_id | uuid | no | FK rent_history(id) RESTRICT |
| billing_period | date | no | First day of month |
| amount_due | numeric(12,2) | no | CHECK `>= 0`; immutable snapshot |
| currency | char(3) | no | |
| due_date | date | no | |
| status | varchar(20) | no | Proposed `PENDING`,`PARTIALLY_PAID`,`PAID`,`VOID` |
| generated_at | timestamptz | no | |
| created_at, updated_at | timestamptz | no | |

Unique `(assignment_id,billing_period)` guarantees idempotency. Index `(status,due_date)`, `(assignment_id,billing_period DESC)`. Overdue is computed from due date and configurable policy; do not persist a second contradictory overdue flag.

### additional_charges

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| assignment_id | uuid | no | FK tenant_assignments(id) RESTRICT |
| created_by_user_id | uuid | no | FK users(id) RESTRICT |
| description | text | no | non-blank service validation |
| amount | numeric(12,2) | no | CHECK `> 0` |
| currency | char(3) | no | |
| due_date | date | no | |
| status | varchar(20) | no | Proposed `PENDING`,`PARTIALLY_PAID`,`PAID`,`CANCELLED` |
| created_at, updated_at | timestamptz | no | |

Index `(assignment_id,due_date)`, `(status,due_date)`. Payment allocations are calculated from verified payments; if partial payments are approved, add an allocation table before implementation.

### payments

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| payer_user_id | uuid | no | FK users(id) RESTRICT |
| assignment_id | uuid | yes | FK tenant_assignments(id) RESTRICT |
| rent_record_id | uuid | yes | FK rent_records(id) RESTRICT |
| additional_charge_id | uuid | yes | FK additional_charges(id) RESTRICT |
| purpose | varchar(24) | no | CHECK `RENT`,`ADDITIONAL_CHARGE`,`DEPOSIT` (deposit use remains undecided) |
| gateway | varchar(40) | no | Provider adapter name |
| gateway_order_id | varchar(160) | yes | Unique per gateway when present |
| gateway_payment_id | varchar(160) | yes | Unique per gateway when present |
| idempotency_key | varchar(160) | no | Unique |
| amount | numeric(12,2) | no | CHECK `> 0` |
| currency | char(3) | no | |
| method | varchar(40) | yes | Gateway-reported method, no card data |
| status | varchar(24) | no | `CREATED`,`PENDING`,`SUCCEEDED`,`FAILED`,`REFUNDED` |
| verified_at | timestamptz | yes | Required for SUCCEEDED |
| gateway_payload_reference | text | yes | Prefer opaque reference; avoid storing sensitive payload |
| failure_code | varchar(100) | yes | |
| failure_message | text | yes | Sanitized |
| created_at, updated_at | timestamptz | no | |

Check exactly one target obligation for RENT/ADDITIONAL_CHARGE; provider transaction uniqueness; indexes `(payer_user_id,created_at DESC)`, `(status,created_at)`, obligation FKs. Payment attempts are immutable in amount/target after gateway order creation. Webhook processing must be idempotent.

### move_out_requests

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| assignment_id | uuid | no | FK tenant_assignments(id) RESTRICT |
| requested_by_user_id | uuid | no | FK users(id) RESTRICT |
| requested_move_out_date | date | no | |
| reason | text | no | |
| status | varchar(20) | no | `PENDING`,`APPROVED`,`REJECTED`,`COMPLETED` |
| reviewed_by_user_id | uuid | yes | FK users(id) RESTRICT; owner role invariant |
| reviewed_at | timestamptz | yes | |
| review_note | text | yes | |
| effective_end_date | date | yes | |
| completed_at | timestamptz | yes | |
| created_at, updated_at | timestamptz | no | |

Index `(status,created_at)`, `(assignment_id,created_at DESC)`. A partial unique index may permit only one open move-out request per assignment; enforce in service/transaction. Owner-only decision is checked by authorization and audit.

### refunds

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| assignment_id | uuid | no | FK tenant_assignments(id) RESTRICT |
| move_out_request_id | uuid | no | FK move_out_requests(id) RESTRICT, UNIQUE |
| deposit_id | uuid | no | FK security_deposits(id) RESTRICT |
| approved_by_user_id | uuid | no | FK users(id) RESTRICT |
| deposit_amount_snapshot | numeric(12,2) | no | CHECK `>= 0` |
| deductions_amount | numeric(12,2) | no | CHECK `>= 0` |
| refundable_amount | numeric(12,2) | no | CHECK `>= 0` |
| currency | char(3) | no | |
| deduction_notes | text | yes | |
| status | varchar(20) | no | `APPROVED`,`PROCESSING`,`PROCESSED`,`FAILED` |
| provider | varchar(40) | yes | |
| provider_refund_id | varchar(160) | yes | Unique per provider when present |
| processed_at | timestamptz | yes | |
| failure_message | text | yes | Sanitized |
| created_at, updated_at | timestamptz | no | |

Check `refundable_amount = greatest(0, deposit_amount_snapshot - deductions_amount)` per settlement policy when approved; transactionally ensure no duplicate refund. Index `(status,created_at)`.

### maintenance_requests

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| assignment_id | uuid | no | FK tenant_assignments(id) RESTRICT |
| submitted_by_user_id | uuid | no | FK users(id) RESTRICT |
| category | varchar(60) | no | |
| description | text | no | |
| status | varchar(20) | no | Proposed `OPEN`,`IN_PROGRESS`,`COMPLETED` |
| owner_response | text | yes | Latest summary; full update history can use audit log until need for dedicated replies confirmed |
| completed_at | timestamptz | yes | |
| created_at, updated_at | timestamptz | no | |

Indexes `(status,created_at DESC)`, `(assignment_id,created_at DESC)`. Photos are stored in private object storage; persist only private object keys in `attachment_keys` and validate ownership/type/size at upload service.

### maintenance_expenses

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| maintenance_request_id | uuid | yes | FK maintenance_requests(id) RESTRICT |
| house_id | uuid | no | FK houses(id) RESTRICT |
| recorded_by_user_id | uuid | no | FK users(id) RESTRICT |
| description | text | no | |
| amount | numeric(12,2) | no | CHECK `>= 0` |
| currency | char(3) | no | |
| incurred_on | date | no | |
| vendor_reference | text | yes | |
| created_at, updated_at | timestamptz | no | |

Indexes `(house_id,incurred_on DESC)`, `(maintenance_request_id)`.

### support_tickets

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| requester_user_id | uuid | no | FK users(id) RESTRICT |
| subject | varchar(200) | no | |
| description | text | no | |
| attachment_keys | text[] | no | Default empty array; private object keys only |
| category | varchar(60) | yes | Admin classification |
| priority | varchar(10) | no | `LOW`,`MEDIUM`,`HIGH`; default policy to confirm |
| status | varchar(20) | no | `OPEN`,`IN_PROGRESS`,`RESOLVED` |
| resolved_at | timestamptz | yes | |
| created_at, updated_at | timestamptz | no | |

Indexes `(status,priority,created_at DESC)`, `(requester_user_id,created_at DESC)`. Tenant reads are always requester-scoped; Admin can manage all.

### ticket_replies

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| ticket_id | uuid | no | FK support_tickets(id) RESTRICT |
| author_user_id | uuid | no | FK users(id) RESTRICT |
| message | text | no | |
| attachment_keys | text[] | no | Default empty array; private object keys only |
| created_at | timestamptz | no | |

Index `(ticket_id,created_at)`; tickets and replies are retained according to policy.

### notifications

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| recipient_user_id | uuid | no | FK users(id) RESTRICT |
| type | varchar(60) | no | |
| title | varchar(200) | no | |
| body | text | no | Avoid sensitive payment/auth details |
| resource_type | varchar(40) | yes | |
| resource_id | uuid | yes | No FK because multiple resource tables |
| read_at | timestamptz | yes | |
| created_at | timestamptz | no | |

Index `(recipient_user_id,created_at DESC)` and partial unread index. Channel preferences/delivery remain an open decision; delivery event table is not added until channels are chosen.

### audit_logs

| Column | Type | Null | Key / constraint |
|---|---|---:|---|
| id | uuid | no | PK |
| actor_user_id | uuid | yes | FK users(id) SET NULL to preserve event after account deletion |
| action | varchar(100) | no | |
| entity_type | varchar(80) | no | |
| entity_id | uuid | yes | Polymorphic reference; no FK |
| occurred_at | timestamptz | no | Default now() |
| request_id | varchar(100) | yes | Correlation ID |
| metadata | jsonb | no | Default `{}`; allowlisted non-secret fields only |

Indexes `(entity_type,entity_id,occurred_at DESC)`, `(actor_user_id,occurred_at DESC)`, `(occurred_at DESC)`. Append-only to application roles; avoid storing password, token, gateway secret or unnecessary PII.

## ER diagram

```mermaid
erDiagram
  USERS ||--o{ TENANT_ASSIGNMENTS : tenant
  USERS ||--o{ TENANT_ASSIGNMENTS : assigned_by
  HOUSES ||--o{ TENANT_ASSIGNMENTS : hosts
  TENANT_ASSIGNMENTS ||--o{ RENT_HISTORY : terms
  TENANT_ASSIGNMENTS ||--|| SECURITY_DEPOSITS : deposit
  TENANT_ASSIGNMENTS ||--o{ RENT_RECORDS : billed
  RENT_HISTORY ||--o{ RENT_RECORDS : snapshots
  TENANT_ASSIGNMENTS ||--o{ ADDITIONAL_CHARGES : charged
  USERS ||--o{ PAYMENTS : pays
  RENT_RECORDS ||--o{ PAYMENTS : settled_by
  ADDITIONAL_CHARGES ||--o{ PAYMENTS : settled_by
  TENANT_ASSIGNMENTS ||--o{ MOVE_OUT_REQUESTS : requests
  MOVE_OUT_REQUESTS ||--o| REFUNDS : settlement
  SECURITY_DEPOSITS ||--o{ REFUNDS : returns
  TENANT_ASSIGNMENTS ||--o{ MAINTENANCE_REQUESTS : reports
  MAINTENANCE_REQUESTS ||--o{ MAINTENANCE_EXPENSES : costs
  HOUSES ||--o{ MAINTENANCE_EXPENSES : incurs
  USERS ||--o{ SUPPORT_TICKETS : opens
  SUPPORT_TICKETS ||--o{ TICKET_REPLIES : contains
  USERS ||--o{ TICKET_REPLIES : authors
  USERS ||--o{ NOTIFICATIONS : receives
  USERS ||--o{ AUDIT_LOGS : acts
```

## Database constraints and integrity

- Seed and protect exactly the five house codes. Do not allow arbitrary house creation in Phase 1.
- Enforce one active assignment per house with a partial unique index; enforce tenant role and any one-house-per-tenant policy in service/transaction.
- Assignment, rent-term, deposit and audit creation on assignment must commit atomically.
- Use exclusion/transactional checks to prevent overlapping rent-history intervals.
- Unique `(assignment_id,billing_period)` prevents duplicate monthly rent generation even under retries/concurrency.
- A successful payment requires verified timestamp and provider IDs; a failed attempt cannot transition to paid. Database check constraints cover local invariants; verified callback handling enforces state transition.
- Ensure financial amounts are non-negative and currency/amount snapshots immutable after obligation/payment creation except through audited correction/refund flows.
- Prevent cross-tenant reads in service queries and authorization; do not trust IDs supplied by the client.
- Validate role-to-foreign-key semantics in service layer (e.g. assignment tenant is TENANT, creator is OWNER, invitation creator is ADMIN) because ordinary FKs cannot enforce related row roles.
- Refund approval and processing status are distinct. House vacancy derives from completed assignment lifecycle.

## Transaction requirements

- Tenant assignment: lock house and tenant eligibility; insert assignment/rent term/deposit/audit in one transaction.
- Rent generation: insert idempotently with unique constraint; batch failures are retryable and observable.
- Gateway event: verify signature/provider state first; then in a transaction deduplicate event, record payment, allocate to obligation, recalculate status, create receipt reference and audit/notification outbox work.
- Owner move-out decision/refund approval/completion: lock request/assignment/deposit/obligations; validate state; update all affected rows plus audit atomically.
- Use idempotency keys for client payment initiation and gateway event/refund commands. Avoid calling external gateway while holding a long DB transaction; use an outbox/retry pattern for external side effects.

## Deletion and retention

Use `RESTRICT` for financial/property foreign keys so history cannot be cascade-deleted. Disable/anonymize accounts rather than deleting them where they own financial history. Audit records are append-only and retained under a confirmed retention policy. Private attachments may be deleted/expired per a retention policy, but referenced business records and financial evidence remain. No cascade delete on assignments, rent, payments, charges, refunds, tickets or audit logs. `SET NULL` on audit actor preserves audit event where legally permitted.

