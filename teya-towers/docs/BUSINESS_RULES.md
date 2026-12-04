# Teya Towers Phase 1 Business Rules and Workflows

## Confirmed rules

1. Admin creates tenant accounts.
2. House Owner directly handles physical maintenance requests.
3. Rent is generated automatically every month.
4. Owner enters the security deposit amount during tenant assignment.
5. Only Owner approves or rejects a tenant move-out request.
6. Property catalog contains exactly GF1, GF2, FF1, FF2 and SF2.
7. Only vacant houses can receive new assignments.
8. Tenant assignment and rent history are preserved; rent edits never rewrite generated rent records.
9. Monthly rent generation is idempotent; no duplicate obligation for the same tenancy/billing period.
10. Payment success requires backend verification. Failed/unverified payment is never Paid.
11. Refund approval and actual refund processing are separate states/operations.
12. House becomes vacant only after move-out completion.
13. No future rent is generated after the tenancy's effective end date.
14. Admin manages technical application operations, not property operations.
15. Tenant cannot change assigned house, rent or deposit.
16. Technical support tickets and physical maintenance requests are distinct workflows and records.
17. Backend authorization is mandatory; mobile role navigation is not a security boundary.
18. Important owner actions are auditable; historical financial records are retained.

## Workflows

### Tenant account creation and activation
1. Admin creates a Tenant account using name and contact details, subject to uniqueness validation.
2. Backend creates the account in an invitation/pending-activation state and issues a single-use activation mechanism. Exact delivery and expiry policy remain open.
3. Tenant activates and establishes credentials through a secure endpoint. Backend stores only a password hash, marks account active and records the event.
4. Admin can request a secure reset; Admin cannot view or set the tenant's plaintext password.
5. Owner assigns only an active, eligible Tenant. Account creation does not itself establish tenancy.

### House assignment
1. Owner requests available houses and eligible active tenants.
2. Owner submits house, tenant, move-in date, monthly rent terms and deposit amount.
3. In one database transaction, backend locks/checks house and tenant, verifies vacant/eligible state and no conflicting active assignment, creates assignment, initial rent-history term and security-deposit record, updates house occupancy projection if maintained, and writes audit event.
4. Concurrent assignment conflict fails atomically. Existing assignments are never overwritten or deleted.

### Monthly rent generation
1. Scheduled backend job selects active assignments and the rent-history term applicable to the target billing period.
2. It excludes a tenancy whose effective end date is before the applicable rent period per finalized proration policy.
3. For each eligible assignment and billing period, insert one rent record with amount, due date and period snapshot.
4. Unique assignment + billing-period constraint makes retries idempotent. Use a transaction per bounded batch; record job run/error telemetry.
5. Never update prior generated amounts when rent terms change. Corrections require an auditable adjustment policy (open decision).

### Rent payment
1. Tenant requests payment for an outstanding rent record; backend checks authenticated ownership and computes outstanding amount.
2. Backend creates a payment attempt with internal ID/idempotency key and asks configured gateway adapter to create checkout/order.
3. Tenant completes gateway flow. Redirect/SDK response is informational only.
4. Backend verifies signed webhook and/or queries gateway using server credentials; validate gateway order, amount, currency, state and reference.
5. In a transaction, record verified payment and allocate it to obligation; transition rent record only according to supported payment allocation policy. Duplicate callbacks are idempotent.
6. Generate receipt only after verified success and notify tenant/owner as configured. Pending/failed/invalid verification does not mark paid.

### Additional charge creation and payment
1. Owner selects a tenant/tenancy and submits description, positive amount and due date.
2. Backend validates active/relevant tenancy and creates charge with creator and audit event.
3. Tenant lists only own charges and requests payment. Payment uses the same gateway-verification lifecycle as rent, with charge allocation.
4. A charge is paid only when verified allocations settle it; failed or pending attempt leaves balance outstanding.

### Maintenance request handling
1. Tenant submits category, description and optional photos; backend derives tenant and active house from identity/assignment.
2. Backend creates a maintenance request in initial status and stores attachment references, not untrusted file paths.
3. Owner lists property requests, reviews details, updates status and adds response/expense records.
4. Backend validates transitions, records actor/timestamps, audits important changes and notifies tenant.
5. Admin support tools never modify physical maintenance records.

### Move-out and refund processing
1. Tenant submits expected move-out date and reason for their active assignment; request starts pending. Date notice/proration policy is unresolved.
2. Owner reviews request and current charges/rent/deposit. Only Owner can approve/reject; decision and note are audited.
3. Rejection leaves assignment active. Approval records the planned/effective end lifecycle but does not immediately mark the house vacant or imply refund payment.
4. At move-out settlement, backend calculates outstanding dues and proposed deposit deductions/refundable amount; Owner confirms deductions and refund approval.
5. Refund record enters approved state. Separate processing action sends refund through selected method/provider and records gateway reference/status. Failure/retry remains visible and is not treated as completed.
6. When the move-out completion criteria are met, Owner completes move-out; assignment receives effective end date, future rent generation stops, and house becomes vacant. Exact completion checklist/timing is an open decision.
7. All operations are transactional where multi-record consistency is required and idempotent on retry.

### Technical support ticket resolution
1. Authenticated user submits app-related subject/category/description and optional screenshot; backend associates requester from JWT.
2. Ticket begins Open. Admin classifies category, sets Low/Medium/High priority, transitions to In Progress, and replies.
3. Requester can read/reply only to own ticket; Admin can access technical ticket queue.
4. Admin records resolution and transitions to Resolved. Replies/status updates are timestamped and notifications follow preferences.
5. Physical repair issues go to Maintenance, not this workflow. Ticket reopening policy is unresolved.

## Status guidance

Persist explicit states for workflows that need history. Suggested initial state values are descriptive proposals, not extra business rules: account `INVITED/ACTIVE/DISABLED`; rent/payment `PENDING/PAID/FAILED` plus payment attempt `CREATED/PENDING/SUCCEEDED/FAILED/REFUNDED`; maintenance `OPEN/IN_PROGRESS/COMPLETED`; ticket `OPEN/IN_PROGRESS/RESOLVED`; move-out `PENDING/APPROVED/REJECTED/COMPLETED`; refund `APPROVED/PROCESSING/PROCESSED/FAILED`. Transition policy beyond confirmed permissions should be finalized before implementation.

