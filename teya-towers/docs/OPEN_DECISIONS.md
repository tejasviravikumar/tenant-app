# Teya Towers Phase 1 Open Decisions

These are unresolved product or operational choices. They must not be treated as mandatory rules until confirmed. Where an endpoint or schema needs a field, the design below stores the value/configuration without choosing its policy.

| Decision | Why it matters | Candidate options / proposed default (non-binding) |
|---|---|---|
| Rent due-date configuration | Monthly generation and overdue states need a calendar rule. | Fixed building-wide day; per-house/tenancy day. Proposed default: configurable property-level day, clamped to month end. |
| Grace period and overdue calculation | Determines dashboard balances/status/notifications. | No grace; configurable number of days. Proposed default: configurable days after due date. |
| Partial payments | Affects balances, payment allocation and Paid state. | Disallow; allow partial allocations. Proposed default: allow multiple payments, mark paid only when balance is zero. |
| Payment allocation/overpayment/refunds | Defines treatment of extra or duplicate funds. | Reject amount above balance; hold credit; manual allocation. Proposed default: reject excess payment initiation. |
| Currency and rounding | Gateway and monetary persistence contract. | INR likely from prototype, but confirm currency and minor-unit rules. |
| Rent generation timing/time zone | Job schedule, retries and billing-period cutoff. | Local property time zone (Asia/Kolkata appears in prototype context); confirm authoritative property zone and day/time. |
| Proration at move-in/move-out | Defines first/last period rent. | Full month; daily proration; manual adjustment. |
| Assignment uniqueness | Requirement says prevent multi-house tenant assignment unless explicitly supported. | Enforce one active assignment per tenant (proposed default); allow multiple after explicit decision. |
| Tenant invitation delivery and expiry | Activation flow needs transport and token lifetime. | SMS/email/both; expiry and resend policy. |
| Security deposit collection tracking | Amount is entered at assignment; whether and how collected must be decided. | Track expected amount only; add collection/payment records. Schema supports amount and optional collection status/reference. |
| Deposit changes after assignment | Controls history and tenant visibility. | Disallow; Owner adjustment with audit trail. |
| Move-out notice and completion criteria | Approval, effective end and vacancy timing depend on operational checklist. | Required notice days, key return/inspection/dues rules. No threshold assumed. |
| Refund payment method/provider | Determines actual refund processing integration. | Original gateway, bank transfer, manual record. Keep provider-neutral refund state until chosen. |
| Refund deductions and dispute flow | Needed for transparent final settlement. | Allowed deduction categories, evidence, tenant acknowledgement/dispute window. |
| Payment gateway/provider | Adapter must support Cashfree, but final provider and account setup are not fixed. | Cashfree candidate; confirm products, methods, webhook setup and live-mode process. |
| Gateway payment timeout/reconciliation | Defines stale pending attempts and scheduled reconciliation. | Confirm polling interval, expiry and manual reconciliation path. |
| Maintenance assignment to external technicians | Owner handles requests, but delegation and technician accounts are unresolved. | Owner-only workflow for Phase 1 (proposed); external assignment later if approved. |
| Maintenance status transitions and expense approval | Defines who can close work and what expense evidence is required. | Owner controls; confirm whether tenant acknowledgement is needed. |
| File storage provider and limits | Photos/screenshots require storage, access control and retention. | Private object storage with signed short-lived URLs; provider, size/type limits and retention to confirm. |
| Notification channels and preferences | Determines delivery and failure handling. | In-app notifications baseline; email/SMS/push channels to confirm. |
| Support categories, reopening and SLA | Admin queue needs taxonomy and response expectations. | Confirm categories, whether resolved tickets can reopen, and service targets. |
| App issue data source | No crash-monitoring integration is selected. | Admin-entered records initially; automated reporting later. Confirm privacy/consent requirements. |
| Profile editable fields and password policy | Security/user experience requirements. | Confirm editable name/email/phone, verification requirements, password length and reset policy. |
| Account disable/delete and retention | Impacts financial history and privacy obligations. | Prefer disable/anonymize while preserving legally required financial records; confirm retention schedule. |
| Property owner contact visibility | Tenant profile needs approved owner contact. | Confirm exact fields and whether Admin contact is also shown. |
| Dashboard month and activity retention | Defines monthly filters and recent activity window. | Confirm default month/current month and activity window. |

## Confirmed decisions (not open)

- Exactly five houses: GF1, GF2, FF1, FF2, SF2.
- Admin creates tenant accounts and handles app/technical support.
- Owner manages property, rent, physical maintenance and move-out decisions.
- Tenant cannot change assigned house, rent or deposit.
- Rent is generated monthly; generation is idempotent and stops after effective tenancy end.
- Payment must be backend-verified; failed payments are never paid.
- Refund approval and actual processing are separate.
- House is vacant only after move-out completion.

