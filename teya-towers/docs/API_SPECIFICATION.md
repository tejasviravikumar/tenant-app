# Teya Towers Phase 1 REST API Specification

## Conventions

Base path: `/api/v1`. JSON request/response over HTTPS. UUID identifiers. Dates are ISO `YYYY-MM-DD`; timestamps are ISO-8601 UTC; money is decimal string plus ISO currency to avoid floating-point ambiguity. Paginated collections use `?page=0&size=20&sort=createdAt,desc` and return `{ "items": [], "page": 0, "size": 20, "totalItems": 0 }`. Authenticated endpoints require `Authorization: Bearer <access-token>`.

Success responses use the resource JSON shown in each row (or `204 No Content` explicitly). Errors use `{ "code":"VALIDATION_ERROR", "message":"...", "fieldErrors":[{"field":"...","message":"..."}], "requestId":"..." }`. Never return credentials, hashes, gateway secrets or another tenant's data. Common codes: `400` malformed/invalid; `401` missing/invalid auth; `403` wrong role/forbidden; `404` missing or deliberately concealed out-of-scope resource; `409` state/uniqueness conflict; `413` upload too large; `415` unsupported media; `429` throttled; `500` unexpected; `502` provider failure; `503` dependency unavailable. Each row lists endpoint-specific success and validation/conflict codes in addition. Authorization must be enforced server-side.

Unless noted, responses are `200` for reads/updates, `201` for creation, and standard common errors apply. Request/response examples below are schemas with representative fields, not exhaustive serialized DTOs.

## 1. Authentication

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| POST `/auth/login` | Sign in; Public | `{email,password}` → `{accessToken,refreshToken,expiresIn,user:{id,role,fullName}}` | Required credentials, active account, rate limit; `200,400,401,423,429` |
| POST `/auth/refresh` | Renew session; Public with refresh token | `{refreshToken}` → same token shape | Valid, unexpired, unrevoked token; rotation/reuse rules; `200,400,401` |
| POST `/auth/logout` | Revoke session; Any authenticated | `{refreshToken}` → `204` | Token belongs to caller; idempotent revoke; `204,400,401` |
| POST `/auth/activate` | Set credentials for Admin-created Tenant; Public with invitation token | `{token,newPassword}` → `{user:{id,role,accountStatus}}` | Single-use valid token, tenant invitation, password policy; `200,400,401,409,410` |
| POST `/auth/password-reset-requests` | Request reset; Public | `{email}` → `{message}` generic response | Always avoid account enumeration; throttled; `202,400,429` |
| POST `/auth/password-reset` | Complete reset; Public with reset token | `{token,newPassword}` → `204` | Valid unexpired single-use token, password policy; `204,400,401,410` |
| POST `/auth/change-password` | Change own password; Any authenticated | `{currentPassword,newPassword}` → `204` | Verify current password/policy; invalidate/revoke sessions per policy; `204,400,401,422` |
| GET `/users/me` | Current profile; Any authenticated | — → `{id,role,fullName,email,phone,accountStatus}` | Caller only; `200,401` |
| PATCH `/users/me` | Edit permitted own profile; Any authenticated | `{fullName?,email?,phone?}` → profile | Allowlist editable fields, format and uniqueness; reject role/status; `200,400,401,409,422` |

## 2. Admin – User Management

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| GET `/admin/users` | Search/list accounts; Admin | Filters `role,status,q` → paginated user summaries | Valid filters; redact auth data; `200,400,401,403` |
| POST `/admin/users` | Create Tenant, Owner, or Admin account; Admin | `{fullName,email,phone,role}` → one-time temporary credential and account profile | Unique email/phone; authenticated Admin only; force password update; `201,400,401,403,409,422` |
| GET `/owner/property` | View houses, active assignments, rent breakdowns, and tenant profiles awaiting approval; Owner | — → property snapshot | Owner only; `200,401,403` |
| POST `/owner/property/tenants/{tenantId}/approval` | Approve tenant and create house assignment; Owner | `{houseCode,securityDepositAmount}` → updated property snapshot | Pending tenant and vacant house required; deposit is non-negative INR with at most two decimal places; `200,400,401,403,404,409` |
| GET `/admin/users/{userId}` | Account detail; Admin | — → account profile/status/timestamps | Existing user; no password/session secrets; `200,401,403,404` |
| POST `/admin/tenants` | Create/invite Tenant; Admin | `{fullName,email,phone?}` → `{id,role,accountStatus:"INVITED",invitationStatus}` | Unique normalized contact, valid data; creates invitation, not house assignment; `201,400,401,403,409,422` |
| POST `/admin/users/{userId}/password-reset-requests` | Send secure reset; Admin | `{}` → `{status:"REQUESTED"}` | Existing manageable account; Admin never supplies/views password; `202,401,403,404,409` |
| PATCH `/admin/users/{userId}/status` | Disable/reactivate access; Admin | `{accountStatus:"ACTIVE"|"DISABLED"}` → updated account summary | Allowed state transition; no deleting financial history; `200,400,401,403,404,409` |

## 3. Admin – Technical Support

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| GET `/admin/support-tickets` | Queue/list; Admin | Filters `status,priority,category,q`; page → ticket summaries | Valid enums/paging; `200,400,401,403` |
| GET `/admin/support-tickets/{ticketId}` | Ticket and replies; Admin | — → `{ticket,replies:[...]}` | Existing ticket; `200,401,403,404` |
| PATCH `/admin/support-tickets/{ticketId}` | Categorize, priority and status; Admin | `{category?,priority?,status?}` → updated ticket | Valid enum and transitions; status change audited; `200,400,401,403,404,409` |
| POST `/admin/support-tickets/{ticketId}/replies` | Reply; Admin | `{message,attachmentKeys?}` → reply | Nonblank message or valid attachment; `201,400,401,403,404,413,415` |

## 4. Admin – App Issue Tracking

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| GET `/admin/app-issues` | List/filter technical issue log; Admin | Filters `status,priority,type,from,to`; page → summaries | Valid filters; `200,400,401,403` |
| POST `/admin/app-issues` | Record an issue; Admin | `{type,summary,description,priority?,appVersion?,device?,os?,occurredAt?}` → issue | Required type/summary, bounded metadata; reject secrets; `201,400,401,403,422` |
| GET `/admin/app-issues/{issueId}` | Issue detail; Admin | — → issue details/resolution | Existing issue; `200,401,403,404` |
| PATCH `/admin/app-issues/{issueId}` | Update status/priority/resolution; Admin | `{status?,priority?,resolutionNotes?}` → issue | Allowed transitions, safe notes; `200,400,401,403,404,409` |

## 5. House Owner – Dashboard

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| GET `/owner/dashboard` | Property metrics and recent events; Owner | `?month=YYYY-MM` → `{totalHouses:5,occupied,vacant,currentTenants, rentCollected,pendingRent,activities:[...]}` | Valid month; figures derived from persisted verified records; `200,400,401,403,503` |

## 6. House Owner – Houses and Tenants

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| GET `/owner/houses` | List five houses with occupancy/current tenant; Owner | Optional `?status=OCCUPIED|VACANT` → paginated/list houses | Only catalog IDs; `200,400,401,403` |
| GET `/owner/houses/{houseId}` | House, active tenant and rent history; Owner | — → `{house,activeAssignment,rentHistory,tenantHistory}` | House in fixed catalog; `200,401,403,404` |
| GET `/owner/tenants` | Eligible/current/historical property tenants; Owner | `?status=ACTIVE|INVITED|FORMER&q=` → summaries | Scope to property-relevant users; `200,400,401,403` |
| POST `/owner/assignments` | Assign active tenant and set deposit/rent; Owner | `{houseId,tenantUserId,moveInDate,monthlyRent,currency,securityDepositAmount}` → `{assignment,initialRentTerm,deposit}` | Vacant house, eligible tenant, no conflicting active assignment; transaction; `201,400,401,403,404,409,422` |
| POST `/owner/assignments/{assignmentId}/end-and-reassign` | Change tenant while preserving history; Owner | `{newTenantUserId,newMoveInDate,monthlyRent,securityDepositAmount}` → `{endedAssignment,newAssignment}` | Prior assignment valid; house/tenant constraints; atomic; `201,400,401,403,404,409,422` |
| POST `/owner/houses/{houseId}/rent-history` | Add rent term; Owner | `{monthlyAmount,currency,effectiveFrom}` → rent history term | Positive/non-negative per policy, valid non-overlap date, valid house; past generated rent unchanged; `201,400,401,403,404,409,422` |
| GET `/owner/assignments/{assignmentId}/history` | Tenant/house tenancy history; Owner | — → assignment periods and associated rent terms | Property assignment only; `200,401,403,404` |

## 7. House Owner – Rent and Payments

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| GET `/owner/rent-records` | List rent obligations; Owner | Filters `month,status,houseId,tenantUserId`; page → records with balance | Valid filters; overdue derived by policy; `200,400,401,403` |
| GET `/owner/payments` | Property transaction history; Owner | Filters `from,to,status,houseId,tenantUserId`; page → payment summaries | Only property-related; gateway state verified; `200,400,401,403` |
| GET `/owner/payments/{paymentId}` | Transaction detail; Owner | — → payment details/provider reference/status | No sensitive gateway payload; `200,401,403,404` |
| GET `/owner/payments/{paymentId}/receipt` | View/download receipt; Owner | — → `{receiptUrl,expiresAt}` or PDF stream | Successful verified payment only; authorized property record; `200,401,403,404,409` |

## 8. House Owner – Additional Charges

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| POST `/owner/additional-charges` | Create charge; Owner | `{assignmentId,description,amount,currency,dueDate}` → charge | Relevant tenancy, nonblank description, amount `>0`; audit; `201,400,401,403,404,422` |
| GET `/owner/additional-charges` | List property charges; Owner | Filters `status,houseId,tenantUserId,from,to`; page → charges/balances | Valid filters; `200,400,401,403` |
| GET `/owner/additional-charges/{chargeId}` | Charge details/payment state; Owner | — → charge plus verified transactions | Property scope; `200,401,403,404` |

## 9. House Owner – Move-out and Refunds

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| GET `/owner/move-out-requests` | Review queue; Owner | Filter `status`; page → requests plus assignment | Valid state; `200,400,401,403` |
| GET `/owner/move-out-requests/{requestId}` | Request, dues, deposit and settlement details; Owner | — → `{request,outstandingDues,deposit,refund?}` | Property scope; `200,401,403,404` |
| POST `/owner/move-out-requests/{requestId}/decision` | Approve or reject; Owner | `{decision:"APPROVE"|"REJECT",note?}` → updated request | Pending only, owner role; decision does not itself vacate house/refund; audit; `200,400,401,403,404,409,422` |
| POST `/owner/move-out-requests/{requestId}/refund-approvals` | Approve deposit settlement; Owner | `{deductionsAmount,deductionNotes?}` → refund `{status:"APPROVED",refundableAmount}` | Request approved, amount within collectible/refundable deposit policy; separate from processing; `201,400,401,403,404,409,422` |
| POST `/owner/refunds/{refundId}/process` | Start approved refund; Owner | `{idempotencyKey}` → `{refund,status:"PROCESSING"}` | Approved and not already successfully processed; gateway adapter; `202,400,401,403,404,409,502` |
| GET `/owner/refunds` | List refund state/history; Owner | Filters `status,houseId,tenantUserId`; page → refund summaries | Valid filters; `200,400,401,403` |
| POST `/owner/move-out-requests/{requestId}/complete` | Complete tenancy end and mark house vacant; Owner | `{effectiveEndDate,completionNote?}` → `{assignment,house,moveOutRequest}` | Approved request; completion prerequisites per finalized policy; stop future rent; atomic; `200,400,401,403,404,409,422` |

## 10. House Owner – Maintenance

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| GET `/owner/maintenance-requests` | List physical requests; Owner | Filters `status,category,houseId`; page → requests | Property scope; `200,400,401,403` |
| GET `/owner/maintenance-requests/{requestId}` | Request/photos/history; Owner | — → request and attachment links | Authorized property request; `200,401,403,404` |
| PATCH `/owner/maintenance-requests/{requestId}` | Progress/status/response; Owner | `{status?,ownerResponse?}` → updated request | Valid transition and nonblank response if supplied; audit; `200,400,401,403,404,409` |
| POST `/owner/maintenance-requests/{requestId}/expenses` | Record work expense; Owner | `{description,amount,currency,incurredOn,vendorReference?}` → expense | Nonnegative amount and valid request/date; `201,400,401,403,404,422` |
| GET `/owner/maintenance-expenses` | Review maintenance costs; Owner | Filters `houseId,from,to`; page → expenses | Valid filters; `200,400,401,403` |

## 11. Tenant – Profile and House

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| GET `/tenant/me/house` | Current house and approved owner contact; Tenant | — → `{house,assignment:{moveInDate},monthlyRent,ownerContact}` | Derived from authenticated tenant; no assignment returns `404`/empty domain code; `200,401,403,404` |
| GET `/tenant/me/profile` | Own profile; Tenant | — → profile summary | Own user only; `200,401,403` |
| PATCH `/tenant/me/profile` | Update permitted profile fields; Tenant | `{fullName?,email?,phone?}` → profile | No house/rent/deposit fields; format/uniqueness; `200,400,401,409,422` |

## 12. Tenant – Rent and Payments

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| GET `/tenant/me/rent-records` | Own rent obligations; Tenant | Filters `month,status`; page → records/balance | Server scopes to caller; `200,400,401,403` |
| POST `/tenant/me/rent-records/{rentRecordId}/payment-attempts` | Start rent payment; Tenant | `{idempotencyKey,returnUrl?}` → `{paymentId,gateway,checkoutUrl,gatewayOrderId,amount,currency,status}` | Caller owns obligation, positive outstanding balance; amount server-calculated; `201,400,401,403,404,409,422,502` |
| GET `/tenant/me/payments` | Own transaction history; Tenant | Filters `from,to,status`; page → payments | Caller scoped; `200,400,401,403` |
| GET `/tenant/me/payments/{paymentId}` | Own payment detail; Tenant | — → payment status/reference/method/date | Caller owns payment; `200,401,403,404` |
| GET `/tenant/me/payments/{paymentId}/receipt` | Download own receipt; Tenant | — → short-lived URL/PDF | Verified successful payment only; `200,401,403,404,409` |
| POST `/payments/gateways/{gateway}/webhook` | Receive provider event; Provider signature authentication, not mobile role | Provider webhook payload → `{received:true}` | Verify signature, event uniqueness/order/amount/state; idempotent; `200,400,401,409` |

## 13. Tenant – Maintenance

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| POST `/tenant/me/maintenance-requests` | Submit physical issue; Tenant | `{category,description,attachmentKeys?}` → request | Active assignment, required text/category; house derived server-side; `201,400,401,403,413,415,422` |
| GET `/tenant/me/maintenance-requests` | List own requests; Tenant | Filter `status`; page → summaries | Server scopes caller; `200,400,401,403` |
| GET `/tenant/me/maintenance-requests/{requestId}` | Own request detail/status/response; Tenant | — → request | Caller ownership; `200,401,403,404` |

## 14. Tenant – Additional Charges and Move-out

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| GET `/tenant/me/additional-charges` | Own charges/balances; Tenant | Filter `status`; page → charges | Caller scope; `200,400,401,403` |
| POST `/tenant/me/additional-charges/{chargeId}/payment-attempts` | Pay charge; Tenant | `{idempotencyKey,returnUrl?}` → payment checkout data | Own outstanding charge; amount server-calculated; `201,400,401,403,404,409,422,502` |
| POST `/tenant/move-out-requests` | Submit move-out request; Tenant | `{requestedDate,reason?}` → request summary | Active assignment required; date at least 30 days away; saves request and notifies active Owners; `200,400,401,403,409` |
| GET `/tenant/me/refunds` | Track own deposit settlement/refund; Tenant | — → settlement/refund statuses and amounts | Caller scope; no owner actions; `200,401,403` |

## 15. Tenant – Technical Support

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| POST `/tenant/me/support-tickets` | Create app-related ticket; Tenant | `{subject,description,attachmentKeys?}` → ticket | Required fields and permitted attachments; never accept requester ID from client; `201,400,401,413,415,422` |
| GET `/tenant/me/support-tickets` | List own tickets; Tenant | Filter `status`; page → summaries | Caller scope; `200,400,401` |
| GET `/tenant/me/support-tickets/{ticketId}` | Own ticket and replies; Tenant | — → `{ticket,replies}` | Requester ownership; `200,401,403,404` |
| POST `/tenant/me/support-tickets/{ticketId}/replies` | Reply to own ticket; Tenant | `{message,attachmentKeys?}` → reply | Own ticket, allowed status policy, nonblank message; `201,400,401,403,404,409,413,415` |

## 16. Notifications

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| GET `/notifications` | List caller's in-app notifications; Any authenticated | `?unreadOnly=true`; page → notifications | Always scope to caller; `200,400,401` |
| PATCH `/notifications/{notificationId}/read` | Mark own notification read; Any authenticated | `{}` → notification or `204` | Caller owns notification; idempotent; `200,204,401,403,404` |
| PATCH `/notifications/preferences` | Update channel preferences; Any authenticated | `{inApp?,push?,email?,sms?}` → preferences | Only supported channels; channel availability unresolved; `200,400,401,422` |

## Supporting file upload API

Attachment workflows need scoped private file access; provider and limits are unresolved. Suggested common endpoints:

| Method and URL | Purpose / role | Request → response | Validation and possible codes |
|---|---|---|---|
| POST `/files/upload-intents` | Create scoped upload; authenticated Tenant/Owner as allowed by target workflow | `{purpose,contentType,fileName,sizeBytes,resourceType?,resourceId?}` → `{uploadId,uploadUrl,objectKey,expiresAt}` | Allowlisted MIME/size, authorized resource; private key; `201,400,401,403,413,415,422` |
| POST `/files/{uploadId}/complete` | Finalize and validate uploaded object; same authorized user | `{}` → `{objectKey,status:"READY"}` | Intent owner, unexpired intent, object exists/content validated; `200,400,401,403,404,409,413,415` |

## Scheduled and provider-triggered operations

Monthly rent generation is an internal scheduled job, not a public mobile endpoint. Provider webhooks are the only public payment callback surface and must use provider signature verification, replay protection, payload validation and idempotency. Never expose an endpoint where the client sets a rent/payment/refund record to `PAID` or marks a house vacant directly.

