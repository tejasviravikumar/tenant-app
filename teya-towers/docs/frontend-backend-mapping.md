# Frontend-to-backend mapping

This document maps the current Expo app under `mobile/` to the backend requested in the Teya Towers backend prompt. It distinguishes implemented UI from flows requested for the backend but not yet present in the UI. The mobile app currently uses `PreviewDataContext`; it has no API client, real sign-in form, or persisted account session.

## Roles and navigation

| Role preview | Tabs in `src/navigation/roleNavigation.js` | Stack routes | Backend scope |
| --- | --- | --- | --- |
| Tenant | Dashboard, Bills, Requests, Payments, Profile | Notices, NewRequest, MoveOutRequest | Own profile, active assignment, rent, payments, maintenance, move-out, announcements, notifications |
| Owner | Dashboard, Property, Overview, Notices | AssignTenant, CreateCharge, ChangeRent, ApproveMoveout, IssueRefund | All five houses, assignments, rent terms, payments, maintenance, deposits, move-out, refunds, announcements |
| Admin | Dashboard, Tickets, Users, Issues, Notices | CreateNotice | Accounts and technical support only; no property finances, assignments, payment review, maintenance decisions, or move-out decisions |

`App.js` exposes a development-only role switcher. In production it renders a placeholder `SignInGate`, not a login form. The role switcher must not be treated as authentication. The app currently navigates the header's “Alerts” action to the role's notices screen; there is no dedicated notifications UI or notification state.

## Screen and action mapping

| Current screen / key | Data shown or captured | Actions and validation in current UI | Backend endpoint(s) | Role and states |
| --- | --- | --- | --- | --- |
| Sign-in gate (`App.js`) | No fields; explanatory placeholder | No sign-in action exists yet | `POST /api/v1/auth/login`, `GET /api/v1/users/me`, `POST /api/v1/auth/logout` | Public login; authenticated self only. UI needs login/loading/error/session states before API integration. |
| Tenant Dashboard (`HomeScreen.js`) | Assigned house, occupancy, rent, December charge/due date, latest notice | Navigate to Bills, NewRequest, Payments, Notices | `GET /api/v1/tenant/dashboard`, with dashboard composed from the caller's assignment, rent record, latest announcement and unread/recent notifications | Tenant only. Needs loading, no-assignment, stale/error and retry states. Current dashboard assumes a house and hardcodes month/date fallbacks. |
| Tenant Bills (`FeatureScreen`, `TenantBills`) | Charge descriptions, due dates, amount, status | “Payment unavailable” alert; no payment flow | `GET /api/v1/rent/records`; `GET /api/v1/charges` | Tenant only; own records. Current rows are generated from local charges. |
| Tenant Payments (`TenantPayments`) | Payment description, amount, paid date, status | Read-only list in the current UI | `GET /api/v1/tenant/payments`; multipart `POST /api/v1/tenant/payments/submissions`; `GET /api/v1/tenant/payments/{paymentId}/proof-url` | Tenant only; server scopes records and proof URLs to the authenticated tenant. The requested QR/proof form still needs to be added in a later UI pass; no receipt is sent. |
| Tenant Requests (`TenantRequests`) | Maintenance category, description, created date, status | Navigate to new request or move-out request | `GET /api/v1/maintenance`; `POST /api/v1/maintenance` | Tenant only; own requests. Current local submit requires description length >= 10 and category Plumbing/Electrical/Appliance/Other. |
| New maintenance request (`NewRequest`) | Category and description; attachment support is absent | Submit local request; same minimum description length | `POST /api/v1/maintenance`; attachment upload API when UI supports images | Tenant only; assignment/house derived by server. Needs upload progress/error and create success state. |
| Move-out request (`MoveOutRequest`) | Reason and requested date | Local validation requires reason length >= 5 and requested date >= 30 days away in `DD/MM/YYYY` | `POST /api/v1/move-outs`; `GET /api/v1/move-outs/me` | Tenant only; active assignment. Prompt requests 30 days' notice; server must validate. |
| Tenant Notices (`TenantNotices`) | Announcement title, message and date | Read-only list | `GET /api/v1/announcements`; detail endpoint if a detail screen is added | Authenticated tenant. |
| Tenant Profile (`TenantProfile`) | Static name, house, phone, email | Navigate to move-out; no profile editing or password form | `GET/PATCH /api/v1/users/me`; `POST /api/v1/auth/change-password`; assignment details via dashboard/profile response | Tenant self only. Current values are hardcoded and require replacement with server data. |
| Owner Dashboard (`OwnerDashboardScreen.js`) | House count, vacant count, rent set, collected/outstanding, maintenance totals, house list and pending move-outs | Navigate to property, overview, assignment, rent, charge, move-out and refund actions | `GET /api/v1/owner/dashboard?month=YYYY-MM` | Owner only. Existing collected/outstanding values are preview calculations (including a hardcoded GF2 outstanding amount); server aggregates must use rent records and verified payments. |
| Owner Property (`OwnerProperty`) | Five houses with floor/position, occupancy, rent | Read-only list | `GET /api/v1/houses`; `GET /api/v1/houses/{houseId}` | Owner only. Include current tenant and rent/deposit/history as needed. |
| Owner Overview (`OwnerOverview`) | Collected/outstanding rent, maintenance collected/spent, rent history, charges, payments, refunds and move-outs | Assign tenant, change rent, create charge, review move-out, prepare refund | `GET /api/v1/owner/dashboard`; `GET /api/v1/rent/records`; `GET /api/v1/payments`; `GET /api/v1/maintenance`; `GET /api/v1/move-outs`; `GET /api/v1/refunds` | Owner only. Current figures derive from preview arrays, not persisted verified records. |
| Assign tenant (`AssignTenant`) | House, tenant name, phone | House must be vacant; local name >= 2 characters and Indian mobile format | `POST /api/v1/owner/assignments`; `GET /api/v1/owner/tenants?status=ACTIVE` | Owner only. Prompt says Admin creates tenant accounts; assignment should select an eligible registered Tenant, so UI's free-text tenant identity needs an account selector before integration. Assignment also captures move-in date, rent and deposit per backend requirements; those inputs are currently absent. |
| Change rent (`ChangeRent`) | House, new monthly amount, effective date | Amount > 0 and real `DD/MM/YYYY` date | `POST /api/v1/owner/houses/{houseId}/rent-history` | Owner only; preserve old terms and generated rent. |
| Create charge (`CreateCharge`) | House, charge type, amount | Amount > 0; local default description and due date | `POST /api/v1/owner/additional-charges` | Owner only. Prompt describes additional charges; current UI includes Rent/Maintenance/Other types and does not capture a custom description/date. |
| Review move-out (`ApproveMoveout`) | Pending request, reason, review note | Approve or decline | `POST /api/v1/owner/move-outs/{requestId}/decision` | Owner only; pending requests only. Decision must not itself vacate the house or issue a refund. |
| Refund (`IssueRefund`) | Select payment, amount and reason | Amount > 0 and no greater than selected payment; reason length >= 5; currently creates a local “refund draft” | `POST /api/v1/owner/move-outs/{requestId}/refund-approvals`; separate processing endpoint only after product/provider policy is settled | Owner only. Prompt specifies deposit settlement/refund status, while current UI drafts a refund against a payment. Align UI flow before integrating. |
| Owner Notices (`OwnerNotices`) | Announcement title/message/date | Current list is read-only; no Owner create route is registered | `GET /api/v1/announcements`; requested owner create/edit/delete endpoints | Owner only per prompt. Current route setup does not expose owner editing. |
| Admin Dashboard (`AdminDashboardScreen.js`) | Static statement that support data is disconnected; links to tickets, users and issues | Navigate to admin tabs | `GET /api/v1/admin/dashboard` (support/user/issue counts only) | Admin only; explicitly no property financial data. |
| Admin Tickets (`AdminTickets`) | Empty state only | No ticket form or reply UI | `GET /api/v1/admin/support-tickets`; detail/status/reply endpoints | Admin queue; requester-facing ticket creation/listing is requested but not present in current screens. |
| Admin Users (`AdminUsers`) | Empty state only | No create/disable/reset form | `GET /api/v1/admin/users`; `POST /api/v1/admin/tenants`; account status/reset endpoints | Admin only. Admin creates Tenant accounts; never returns or sets plaintext passwords. |
| Admin Issues (`AdminIssues`) | Empty state only | No issue-create or update form | `GET/POST /api/v1/admin/app-issues`; detail/status endpoints | Admin only. Current prompt emphasizes support and user management; keep issue APIs limited to technical operations. |
| Admin Notices (`AdminNotices`) | Announcement list | UI currently exposes “Create notice” and `CreateNotice` under the Admin navigator | Read-only `GET /api/v1/announcements` for Admin only if retained | **Conflict:** prompt says Admin does not manage announcements, but existing Admin UI exposes create. Preserve the current UI for now; do not grant Admin create/edit/delete permissions without a product decision. |
| Notifications | No dedicated screen; Alerts links to notices | No read/mark-read or device-token action | `GET /api/v1/notifications`; unread count; `PATCH /api/v1/notifications/{id}/read`; mark-all-read; device token register/unregister | Each user sees own notifications only. Push delivery and persistent in-app history are requested backend features, but navigation/UI is not implemented. |

## Current local state and gaps

- `PreviewDataContext.js` owns houses, rent history, requests, charges, payments, expenses, notices, move-outs and refund drafts in React state. Reloading loses changes; there are no server calls.
- Local catalog currently uses `GF1`, `GF2`, `FF1`, `FF2`, `SF2`. The backend prompt overrides this to exactly `GF`, `GF2`, `FF1`, `FF2`, `SF2`; seed only those five IDs and resolve the tenant's default house before integration.
- The app has no image picker/upload, QR display, payment proof form, receipt viewer, ticket creation/reply screen, user-management form, notification inbox, or Expo push-token registration flow.
- `LoadingState` and `ErrorState` components exist but the current screens do not use them for API requests. Implement request loading, empty, retryable error, and success feedback when integrating.
- Screen labels and input date formats use local display formats. API contracts should use ISO dates (`YYYY-MM-DD`) and the mobile adapter should format them for display.
- The current preview role switcher is development-only; production currently shows a placeholder. Remove role switching from production and obtain role from the authenticated server response.

## Backend implementation sequence

1. Confirm the SQLite data model and seed the five required houses; use exact integer-paise storage and UUIDs. The user requested no Flyway; initialize the current schema through idempotent `schema.sql`.
2. Add JWT login, authenticated profile, logout/session invalidation, password hashing, role authorization, validation and consistent error responses. Provision Owner/Admin through a controlled bootstrap process; do not add public privileged registration.
3. Add house catalog, tenant account creation, assignment/history, deposit and effective-dated rent APIs.
4. Add idempotent monthly rent generation and manual UPI proof submission/review; only Owner verification changes a rent obligation to paid. The current payment slice has private Supabase Storage URLs, PENDING/VERIFIED/REJECTED transitions, owner/tenant notifications, and verification audit events.
5. Add maintenance, move-out, deposit settlement/refund state, announcements, notifications/devices, support and Owner/Admin dashboards.
6. Add automated tests for roles, tenant isolation, assignment conflicts, rent idempotency, payment verification and workflow transitions.
7. Integrate the mobile screens through a shared API client and secure token storage without redesigning the UI; add the missing UI flows only where the backend requirements need them.
8. Prepare deployment after choosing persistent storage. Render Free has ephemeral disk, so SQLite must not be placed there as persistent production data; choose a genuinely persistent free arrangement or an alternative database only after explaining the tradeoff.

## Decisions and conflicts to resolve during implementation

- The prompt selects SQLite, while `docs/ARCHITECTURE.md` and `docs/DATABASE_DESIGN.md` currently say PostgreSQL. This backend should follow SQLite; update the older docs as schema implementation proceeds.
- The prompt's catalog selects `GF`; current code and older requirements select `GF1`. Use `GF` as requested and update the mobile constant/preview data during frontend integration.
- The current UI exposes Admin announcement creation, contrary to the prompt's Admin restrictions. Keep announcement writes Owner-only unless this is explicitly changed.
- Manual UPI is the selected payment workflow. No payment gateway is in scope. Screenshot and QR uploads use a private Supabase Storage bucket; the server keeps the service-role secret and issues short-lived signed read URLs.
- Push notifications require Expo token registration and a delivery provider; the UI currently has no registration lifecycle. Preserve in-app notifications even when push delivery fails.
- Move-out notice date validation currently requires at least 30 days in the client; enforce the same rule on the server until the policy is changed.
