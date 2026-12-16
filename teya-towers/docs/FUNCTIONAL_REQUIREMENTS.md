# Teya Towers Phase 1 Functional Requirements

## Scope and conventions

This document describes required product behavior, not claims about the current prototype. All persistent operations must be performed through authenticated backend APIs. The backend is authoritative for identity, permissions, amounts, statuses, due dates, payment verification and audit history. UI validation improves usability but never replaces backend validation.

Actors: **Owner** (property operations), **Admin** (application accounts and technical support), **Tenant** (their own account, tenancy and requests). An unauthenticated user may sign in or activate an Admin-created account, but has no property or support data access until authenticated.

## House Owner

### 1. Owner Dashboard
- **Purpose:** Show current occupancy and financial position for the five houses.
- **Actions:** Select a month; open houses, rent, charges, maintenance and move-out details.
- **Behavior:** Show total (always five), occupied and vacant counts; current active tenants; successful rent collected for the selected month; unpaid/overdue rent; recent property events. Compute all figures from persisted records and use backend-defined payment/overdue statuses.
- **Information:** House and active assignment, rent records, verified payments, maintenance and move-out events, timestamps and month.
- **Validation:** Month must be a valid calendar month. Dashboard totals must reflect a consistent data snapshot and must not count failed/unverified payments.
- **Success/failure:** Return figures and an empty activity state where appropriate; on unavailable data, show a retryable error and do not present fabricated totals.
- **Permissions:** Owner only; owner scope is the Teya Towers property.

### 2. House & Tenant Management
- **Purpose:** Manage the five residences, occupancy, current and former tenants, and rent terms.
- **Actions:** List/view GF1, GF2, FF1, FF2, SF2; inspect current tenant/contact and history; assign an eligible tenant to a vacant house; change tenant through an ended assignment plus a new assignment; set rent or schedule a rent change.
- **Behavior:** Display occupied/vacant from active assignments. Preserve assignment periods and rent terms. On assignment, collect the security-deposit amount. Rent change creates an effective-dated rent-history row and affects future rent generation only.
- **Information:** House ID/number, rent and effective date; user identity/contact; assignment dates/status; deposit amount; historical rent periods.
- **Validation:** House must belong to the fixed five-house catalog and be vacant; tenant account must be active and eligible; tenancy conflicts must be rejected; rent/deposit must be non-negative monetary values and effective dates valid. One active tenant per house and (unless product decision changes it) one active house per tenant.
- **Success/failure:** Show the new assignment/rent history after commit; reject conflicts without partial changes and explain unavailable tenants/houses.
- **Permissions:** Owner only. Admin cannot assign tenants or edit property/rent; tenants cannot change their house, rent or deposit.

### 3. Rent & Payments
- **Purpose:** Monitor monthly rent obligations and verified collection.
- **Actions:** Filter rent records by month/status/house/tenant; inspect transaction details; view/download receipts.
- **Behavior:** Show generated rent obligations, amounts due/paid/balance and payment history. Payment becomes successful only after backend gateway verification. Receipt is available only for successful payments. Overdue is derived using the confirmed due-date/grace policy (see `OPEN_DECISIONS.md`).
- **Information:** Tenant, house, billing period, amount, due date, status, payment method, transaction reference, timestamps and receipt reference.
- **Validation:** Filters are valid; displayed amount/status comes from server; failed or pending gateway attempts do not reduce rent due.
- **Success/failure:** Return records/receipt; missing receipt or gateway uncertainty remains non-paid and can be retried/reconciled.
- **Permissions:** Owner reads property rent and payments; tenant reads only their own rent/payments and receipts. Admin has no property-finance access.

### 4. Additional Charges
- **Purpose:** Record non-rent amounts owed by a tenant.
- **Actions:** Create a charge with description, amount and due date; view and filter charges and payment state.
- **Behavior:** Persist charge against a tenant and tenancy/house; expose it to that tenant; reconcile it only against verified payments. Preserve charge and payment history.
- **Information:** Tenant, house/assignment, description, amount, due date, creator, status and timestamps.
- **Validation:** Active or historically relevant tenancy must be identified; description required; amount greater than zero; due date valid; reject duplicate submissions safely.
- **Success/failure:** Show created charge; invalid inputs or stale assignment fail without creating a partial record.
- **Permissions:** Owner creates and views property charges; tenant views/pays own charges; Admin cannot manage charges.

### 5. Move-out & Refunds
- **Purpose:** Review a tenant's move-out request, settle obligations/deposit and complete vacancy.
- **Actions:** Inspect request, outstanding dues and deposit; approve or reject with a recorded decision; record deductions/refund amount; initiate/track refund processing; complete move-out after required settlement/operational steps.
- **Behavior:** Approval is distinct from completion. Refund approval is distinct from sending/settling the refund. House remains occupied until move-out is completed; effective tenancy end stops future rent generation. Preserve request, decision, dues, deductions and refund status.
- **Information:** Tenant/house, expected and effective end dates, request/review notes, outstanding rent/charges, deposit, deductions, approved refund, gateway/reference and status history.
- **Validation:** Only pending requests are reviewable; refund cannot exceed refundable deposit/balance; amounts are non-negative; no completion while required checks are unresolved according to finalized policy. Enforce one terminal decision and idempotent processing.
- **Success/failure:** Show status transitions; failed refund remains approved but processing-failed/pending and is not represented as paid. Rejected request leaves tenancy active.
- **Permissions:** Only Owner approves/rejects and manages property completion/refund; tenant submits and views own request/refund; Admin cannot decide property matters.

### 6. Maintenance
- **Purpose:** Handle physical repair requests and record associated expenses.
- **Actions:** View requests, inspect description/photos, update progress/status, add owner response, record maintenance expense, review completed work/costs.
- **Behavior:** Owner directly handles physical requests; status and responses are visible to the submitting tenant. Keep expense records linked to work where applicable. Technical support remains separate.
- **Information:** Tenant, house, category, description, attachments, status, remarks, timestamps, expense amount/vendor/reference.
- **Validation:** Request must be within property; status transitions valid; expenses are non-negative; uploads conform to allowed size/type policy (to be finalized).
- **Success/failure:** Persist status/reply/expense and notify tenant per notification settings; upload or save failures leave prior state intact.
- **Permissions:** Owner handles all property requests; tenant creates/views own requests; Admin handles no physical maintenance.

### 7. Profile & Settings
- **Purpose:** Maintain owner identity and account security.
- **Actions:** View/update permitted profile fields; change password; manage notifications if enabled; logout.
- **Behavior:** Password changes use authenticated secure flow; logout clears local credentials and invalidates/revokes session according to token design.
- **Information:** Name, email, phone, role, preferences; current/new password only in secure request and never in logs/responses.
- **Validation:** Email/phone format and uniqueness; password policy and current-password/verification requirements are defined by authentication policy.
- **Success/failure:** Show saved profile or validation/conflict error; failed password update preserves current credentials.
- **Permissions:** Owner accesses own profile only.

## Admin

### 1. Technical Dashboard
- **Purpose:** Monitor application support workload.
- **Actions:** View registered-user count, open/in-progress and resolved ticket counts, recent technical issues; filter/open a ticket or issue.
- **Behavior:** Counts derive from users/tickets/issues, not manual values. Exclude deleted/anonymized records according to retention policy.
- **Information:** Aggregate counts, issue/ticket summary, priority/status and timestamps.
- **Validation:** Valid date/status filters; no property financial data shown.
- **Success/failure:** Return aggregates or retryable error.
- **Permissions:** Admin only.

### 2. User Management
- **Purpose:** Manage application account access and create tenant accounts.
- **Actions:** Search/list users; view account details; create Tenant, Owner, or Admin accounts with a username, contact details, and temporary password; reset tenant passwords; enable/disable accounts where policy permits.
- **Behavior:** Admin-created accounts use a temporary password and must change it at first sign-in. Admin password resets set a new temporary password and require a change at next sign-in. Account creation requires an authenticated Admin; public registration cannot grant privileged roles. Admin cannot assign a tenant to a house or change property information.
- **Information:** User ID, role, name, email, phone, account state, creation/last-login timestamps and support-relevant access state.
- **Validation:** Unique normalized username, contact email, and phone; only permitted roles can be created; valid account state transitions.
- **Success/failure:** Return a generated temporary password only in the create/reset response; store only BCrypt password hashes. Duplicate/conflicting accounts return validation error.
- **Permissions:** Admin manages account access and tenant creation. Owner may view tenant details required for property operations but does not administer credentials. Tenant sees own profile only.

### 3. Technical Support
- **Purpose:** Resolve application-use, login and payment-integration problems.
- **Actions:** View tickets and attached screenshots; categorize; set Low/Medium/High priority; transition Open → In Progress → Resolved; reply to user; inspect reply history.
- **Behavior:** Maintain ticket/reply history and notify requester about replies/status changes. A ticket is not a physical maintenance request. Admin replies are visible to ticket owner.
- **Information:** Requester, subject, description, category, attachment references, priority, status, replies and timestamps.
- **Validation:** Required subject/description; permitted category/status/priority; only requester or Admin reads a ticket; no cross-user exposure.
- **Success/failure:** Save reply/status atomically and report upload/message errors without losing prior ticket content.
- **Permissions:** Admin manages all technical tickets; Tenant creates/views/replies to own; Owner may create/view own tickets if enabled, but does not administer tickets. Property maintenance handled by Owner.

### 4. App Issue Tracking
- **Purpose:** Record app crashes, bugs, login/payment errors and resolutions.
- **Actions:** Create or review issue; categorize, set priority/status, record resolution notes; search/filter recurring issues.
- **Behavior:** Store description, occurrence time, app version and available device/OS details; do not store credentials, access tokens, payment secrets or unnecessary personal data.
- **Information:** Issue ID, source, type, summary/details, app/device metadata, status, priority, resolution notes and timestamps.
- **Validation:** Required summary/type; bounded metadata; permitted status transitions; protect access to diagnostic data.
- **Success/failure:** Persist issue or return clear validation/server error; no user-facing ticket is silently converted into an app issue.
- **Permissions:** Admin only for issue-log management. Tenant/Owner can report technical tickets; system-generated diagnostic ingestion is a future integration.

### 5. Admin Profile
- **Purpose:** Maintain Admin account security.
- **Actions:** View/edit permitted own profile; change password; logout.
- **Behavior:** Same secure credential handling as other roles.
- **Information:** Own profile and preferences only.
- **Validation:** Profile uniqueness/format and password policy.
- **Success/failure:** Confirm update or return actionable error.
- **Permissions:** Admin own profile only.

## Tenant

### 1. Dashboard
- **Purpose:** Show the tenant's current tenancy and immediate obligations.
- **Actions:** View assigned house, monthly rent, due date/payment status and active maintenance requests; navigate to payment/request details.
- **Behavior:** Values come from the authenticated tenant's active assignment and rent records. No assignment is represented explicitly; never substitute another tenant's data.
- **Information:** Own assignment, rent record, payment state and maintenance summaries.
- **Validation:** Server enforces identity scope; month/record state is current.
- **Success/failure:** Show current data or an empty/no-active-assignment state; retry on unavailable API.
- **Permissions:** Tenant reads own records only.

### 2. My Profile & House
- **Purpose:** View permitted personal, house and owner/contact information.
- **Actions:** View house details and owner contact; edit permitted personal fields.
- **Behavior:** House, rent and deposit are read-only to tenant. Profile edits affect only own permitted fields.
- **Information:** Own name/email/phone, house number/details, owner-approved contact.
- **Validation:** Field formats, unique contact values, server-owned fields rejected if submitted.
- **Success/failure:** Show updated profile; conflicts/errors preserve prior values.
- **Permissions:** Tenant own profile and assigned house only; owner can view tenant/property details; Admin account support does not grant general profile edit access.

### 3. Rent & Payments
- **Purpose:** Pay rent and access verifiable payment records.
- **Actions:** View due rent/status/history; start online payment through supported gateway methods (UPI, netbanking, cards as supported); view/download receipts.
- **Behavior:** Backend creates payment attempt for server-calculated balance, gateway handles collection, backend verifies callback/webhook or status API before marking paid, then receipt is generated. Tenant return/deep link alone is not proof of payment.
- **Information:** Own rent obligation, amount, period, due date, payment attempt/reference, method/status/date and receipt.
- **Validation:** Amount/tenant/obligation determined by backend; prevent duplicate concurrent successful settlement beyond balance; only own records accessible.
- **Success/failure:** Verified success updates obligation and makes receipt available; pending remains pending; failure never marks paid and can be retried/reconciled.
- **Permissions:** Tenant initiates/views own; Owner views property-wide transactions; Admin cannot access rent/payment operations.

### 4. Maintenance
- **Purpose:** Report physical problems and follow owner response.
- **Actions:** Submit category, description and photos; view status, owner remarks and updates.
- **Behavior:** Request is linked to tenant's active house; Owner handles it and status changes appear to tenant.
- **Information:** House/tenant from authenticated context, category, description, attachments, status, response and timestamps.
- **Validation:** Required category/description; attachment constraints; no tenant-supplied unrelated house ID accepted.
- **Success/failure:** Display created request/reference; upload/API failure is retryable and must not create duplicate request unexpectedly.
- **Permissions:** Tenant creates/views own; Owner views/handles property requests; Admin cannot handle physical work.

### 5. Additional Charges & Move-out
- **Purpose:** View/pay owner-created charges and request tenancy termination/refund.
- **Actions:** View charge descriptions/amounts/due dates/status; pay outstanding charges; submit expected move-out date/reason; track owner decision, dues, deposit deduction and refund status.
- **Behavior:** Charges are read-only except payment. Tenant may submit a move-out request; only Owner approves/rejects. Approval does not itself end tenancy or issue refund. Tenant sees refund state and final amount.
- **Information:** Own charges/payments; request date/reason/status/review; deposit/deductions/refund status.
- **Validation:** Active tenancy; valid future date subject to finalized notice rule; amounts and house cannot be edited by tenant; owner-only decision enforced.
- **Success/failure:** Request/charge payment has server reference; duplicate request and invalid transitions rejected; failed payment leaves charge unpaid.
- **Permissions:** Tenant own charges and move-out only; Owner creates charges and decides/completes move-out/refund; Admin has no property authority.

### 6. Technical Support & Settings
- **Purpose:** Report app issues, follow technical support and manage account settings.
- **Actions:** Create technical ticket with description/screenshots; view/reply to own ticket; change password; manage notification preferences; replay onboarding walkthrough; logout.
- **Behavior:** Ticket is routed to Admin and remains separate from maintenance. Password and token handling follow shared auth policy. Walkthrough is client-side presentation only.
- **Information:** Ticket content/attachments/replies/status; own profile/preferences; no secrets in ticket metadata.
- **Validation:** Required ticket details and allowed attachments; preferences use supported channels; account actions scoped to self.
- **Success/failure:** Show ticket reference/status or retryable error; failed credential update does not log out unexpectedly.
- **Permissions:** Tenant own settings/tickets; Admin responds to technical tickets; Owner does not manage technical ticket queue.

