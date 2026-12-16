export type ApiRole = "TENANT" | "OWNER" | "ADMIN";

export type ApiUser = {
  id: string;
  role: ApiRole;
  fullName: string;
  username: string;
  email: string;
  phone: string | null;
  accountStatus: string;
  passwordChangeRequired: boolean;
};

export type AdminTenant = {
  id: string;
  username: string;
  fullName: string;
  email: string;
  phone: string | null;
  status: "ACTIVE" | "INVITED" | "DISABLED";
  deletedAt: string | null;
  passwordChangeRequired: boolean;
  houseCode: string | null;
  hasAssignmentHistory: boolean;
};

export type AdminCreatedAccount = {
  user: {
    id: string;
    role: ApiRole;
    username: string;
    fullName: string;
    email: string;
    phone: string;
    accountStatus: string;
    passwordChangeRequired: boolean;
  };
  temporaryPassword: string | null;
};

export type OwnerPropertyData = {
  houses: {
    houseCode: string;
    floorLabel: string;
    positionLabel: string | null;
    tenantId: string | null;
    tenantName: string | null;
    tenantEmail: string | null;
    tenantPhone: string | null;
    moveInDate: string | null;
    billingPeriod: string | null;
    rentAmount: number;
    amountDue: number;
    amountPaid: number;
    balance: number;
    dueDate: string | null;
    securityDepositAmount: number | null;
  }[];
  pendingTenants: { id: string; username: string; fullName: string; email: string; phone: string | null }[];
};

export type AdminTenantCredentials = { tenant: AdminTenant; temporaryPassword: string };

type AuthSession = {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  user: ApiUser;
};

export type RentRecord = {
  id: string;
  houseCode: string;
  billingPeriod: string;
  amountDue: number;
  amountPaid: number;
  balance: number;
  rentAmount: number;
  currency: string;
  dueDate: string;
  status: string;
};

export type PaymentSubmission = {
  id: string;
  rentRecordId: string;
  tenantUserId: string;
  tenantName: string | null;
  houseCode: string;
  billingPeriod: string;
  amount: number;
  currency: string;
  paidOn: string;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  submittedAt: string;
  reviewedAt: string | null;
  ownerRemarks: string | null;
  rejectionReason: string | null;
  proofUrl: string | null;
};

export type QrCode = {
  imageUrl: string;
  upiId: string | null;
  expiresInSeconds: number;
};

export type TenantPaymentsData = {
  qrCode: QrCode | null;
  securityDepositAmount: number | null;
  rentRecords: RentRecord[];
  submissions: PaymentSubmission[];
};

export type VerificationEvent = {
  action: string;
  actorName: string;
  remarks: string | null;
  occurredAt: string;
};

export type AppNotification = {
  id: string;
  category: string;
  title: string;
  body: string;
  resourceType: string | null;
  resourceId: string | null;
  readAt: string | null;
  createdAt: string;
};
export type SupportTicket = { id: string; requesterName: string; requesterEmail: string; subject: string; description: string; status: string; createdAt: string; category: string };

export type NotificationList = { unreadCount: number; items: AppNotification[] };

export type MoveOutRequest = {
  id: string;
  requestedDate: string;
  reason: string | null;
  status: string;
  createdAt: string;
};

type BridgeMessage = {
  type: "teya-auth-store";
  id: string;
  operation: "get" | "set" | "delete";
  value?: string;
};

declare global {
  interface Window {
    ReactNativeWebView?: { postMessage: (message: string) => void };
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/+$/, "") ?? "";
const SESSION_KEY = "teya.auth.session.v1";
let currentSession: AuthSession | null = null;
let browserSession: string | null = null;
let requestCounter = 0;

export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "ApiError";
  }
}

export function backendUrlIsConfigured() {
  return Boolean(API_BASE_URL && !API_BASE_URL.includes("YOUR-BACKEND-URL"));
}

function secureStoreRequest(operation: BridgeMessage["operation"], value?: string): Promise<string | null> {
  if (typeof window === "undefined" || !window.ReactNativeWebView?.postMessage) {
    if (operation === "get") return Promise.resolve(browserSession);
    if (operation === "set") browserSession = value ?? null;
    if (operation === "delete") browserSession = null;
    return Promise.resolve(null);
  }

  const id = `auth-${Date.now()}-${++requestCounter}`;
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      window.removeEventListener("teya-native-message", onResponse);
      reject(new ApiError("Secure storage did not respond. Close and reopen the app."));
    }, 8000);
    const onResponse = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      try {
        const response = JSON.parse(detail) as { id: string; value?: string | null; error?: string };
        if (response.id !== id) return;
        window.clearTimeout(timeout);
        window.removeEventListener("teya-native-message", onResponse);
        if (response.error) reject(new ApiError(response.error));
        else resolve(response.value ?? null);
      } catch {
        // Ignore bridge messages that are unrelated to secure session storage.
      }
    };
    window.addEventListener("teya-native-message", onResponse);
    const message: BridgeMessage = { type: "teya-auth-store", id, operation, value };
    window.ReactNativeWebView!.postMessage(JSON.stringify(message));
  });
}

async function persistSession(session: AuthSession | null) {
  currentSession = session;
  if (session) await secureStoreRequest("set", JSON.stringify(session));
  else await secureStoreRequest("delete");
}

async function readStoredSession(): Promise<AuthSession | null> {
  const value = await secureStoreRequest("get");
  if (!value) return null;
  try {
    return JSON.parse(value) as AuthSession;
  } catch {
    await secureStoreRequest("delete");
    return null;
  }
}

function logRequestFailure(url: string, error: unknown, status?: number) {
  const errorName = error instanceof Error ? error.name : "UnknownError";
  const errorMessage = error instanceof Error ? error.message : "Request failed with a non-Error value.";
  const diagnostic = {
    type: "teya-network-diagnostic",
    url: url.slice(0, 2048),
    errorName: errorName.slice(0, 128),
    errorMessage: errorMessage.slice(0, 1500),
    status: status ?? null,
  };
  console.warn("[api] request failed", {
    url: diagnostic.url,
    errorName: diagnostic.errorName,
    errorMessage: diagnostic.errorMessage,
    status: diagnostic.status,
  });
  try {
    if (typeof window !== "undefined") window.ReactNativeWebView?.postMessage(JSON.stringify(diagnostic));
  } catch {
    // Diagnostics must not interfere with the request or login flow.
  }
}

async function readResponse<T>(response: Response, requestUrl: string): Promise<T> {
  const text = await response.text();
  let body: { message?: string } | undefined;
  try {
    body = text ? JSON.parse(text) as { message?: string } : undefined;
  } catch (error) {
    logRequestFailure(requestUrl, error, response.status);
    throw error;
  }
  if (!response.ok) {
    const error = new ApiError(body?.message || `Request failed (${response.status}).`, response.status);
    logRequestFailure(requestUrl, error, response.status);
    throw error;
  }
  return body as T;
}

async function rawRequest<T>(path: string, init: RequestInit, token?: string): Promise<T> {
  if (!backendUrlIsConfigured()) {
    throw new ApiError("Set VITE_API_BASE_URL in teya-towers/.env and rebuild the mobile UI.");
  }
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const requestUrl = `${API_BASE_URL}${path}`;
  let response: Response;
  try {
    response = await fetch(requestUrl, { ...init, headers });
  } catch (error) {
    logRequestFailure(requestUrl, error);
    throw new ApiError("Can't reach the backend. Check that it is running and that VITE_API_BASE_URL points to an address this device can reach. If the server is running, check the network and CORS settings.");
  }
  return readResponse<T>(response, requestUrl);
}

async function refreshAccessToken(): Promise<boolean> {
  if (!currentSession?.refreshToken) return false;
  try {
    const refreshed = await rawRequest<AuthSession>("/api/v1/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken: currentSession.refreshToken }),
    });
    await persistSession(refreshed);
    return true;
  } catch {
    await persistSession(null);
    if (typeof window !== "undefined") window.dispatchEvent(new Event("teya-auth-expired"));
    return false;
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!currentSession) currentSession = await readStoredSession();
  try {
    return await rawRequest<T>(path, init, currentSession?.accessToken);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || !currentSession || !(await refreshAccessToken())) {
      throw error;
    }
    return rawRequest<T>(path, init, currentSession?.accessToken);
  }
}

export async function login(username: string, password: string): Promise<ApiUser> {
  const session = await rawRequest<AuthSession>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  await persistSession(session);
  return session.user;
}

export async function restoreLogin(): Promise<ApiUser | null> {
  currentSession = await readStoredSession();
  if (!currentSession) return null;
  if (currentSession.user.passwordChangeRequired) return currentSession.user;
  return apiRequest<ApiUser>("/api/v1/users/me");
}

export async function logout() {
  try {
    if (currentSession) await apiRequest<void>("/api/v1/auth/logout", { method: "POST" });
  } finally {
    await persistSession(null);
  }
}

export const api = {
  changePassword: (currentPassword: string, newPassword: string) => apiRequest<void>("/api/v1/auth/change-password", {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  }),
  ownerProperty: () => apiRequest<OwnerPropertyData>("/api/v1/owner/property"),
  approveTenant: (tenantId: string, houseCode: string, securityDepositAmount: number, monthlyRent: number, dueDate: string) => apiRequest<OwnerPropertyData>(`/api/v1/owner/property/tenants/${encodeURIComponent(tenantId)}/approval`, {
    method: "POST",
    body: JSON.stringify({ houseCode, securityDepositAmount, monthlyRent, dueDate }),
  }),
  updateHouseRent: (houseCode: string, monthlyRent: number, dueDate: string) => apiRequest<OwnerPropertyData>(`/api/v1/owner/property/houses/${encodeURIComponent(houseCode)}/rent`, {
    method: "PATCH",
    body: JSON.stringify({ monthlyRent, dueDate }),
  }),
  createAccount: (account: { username: string; fullName: string; email: string; phone: string; role: ApiRole }) => apiRequest<AdminCreatedAccount>("/api/v1/admin/users", {
    method: "POST",
    body: JSON.stringify(account),
  }),
  resetTenantPassword: (id: string) => apiRequest<AdminTenantCredentials>(`/api/v1/admin/tenants/${encodeURIComponent(id)}/temporary-password`, { method: "POST" }),
  systemHealth: async () => {
    await apiRequest<ApiUser>("/api/v1/users/me");
    return { status: "UP" as const };
  },
  updateProfile: (updates: { fullName: string; email: string; phone: string }) => apiRequest<ApiUser>("/api/v1/users/me", {
    method: "PATCH",
    body: JSON.stringify(updates),
  }),
  adminTenants: () => apiRequest<AdminTenant[]>("/api/v1/admin/tenants"),
  softDeleteTenant: (id: string) => apiRequest<void>(`/api/v1/admin/tenants/${encodeURIComponent(id)}`, { method: "DELETE" }),
  tenantPayments: () => apiRequest<TenantPaymentsData>("/api/v1/tenant/payments"),
  createMoveOutRequest: (requestedDate: string, reason: string) => apiRequest<MoveOutRequest>("/api/v1/tenant/move-out-requests", {
    method: "POST",
    body: JSON.stringify({ requestedDate, reason }),
  }),
  submitTenantProof: (form: FormData) => apiRequest<{ status: string }>("/api/v1/tenant/payments/submissions", { method: "POST", body: form }),
  ownerPayments: (status = "ALL") => apiRequest<PaymentSubmission[]>(`/api/v1/owner/payments?status=${encodeURIComponent(status)}`),
  ownerQr: () => apiRequest<QrCode | null>("/api/v1/owner/payments/qr-code"),
  replaceOwnerQr: (form: FormData) => apiRequest<QrCode>("/api/v1/owner/payments/qr-code", { method: "POST", body: form }),
  reviewPayment: (id: string, decision: "VERIFIED" | "REJECTED", remarks?: string) => apiRequest<PaymentSubmission>(
    `/api/v1/owner/payments/${encodeURIComponent(id)}/verification`,
    { method: "POST", body: JSON.stringify(decision === "REJECTED" ? { decision, rejectionReason: remarks } : { decision, remarks }) },
  ),
  verificationHistory: (id: string) => apiRequest<{ paymentId: string; events: VerificationEvent[] }>(
    `/api/v1/owner/payments/${encodeURIComponent(id)}/verification-history`,
  ),
  notifications: () => apiRequest<NotificationList>("/api/v1/notifications"),
  createSupportTicket: (role: "OWNER" | "TENANT", subject: string, description: string) => apiRequest<SupportTicket>(`/api/v1/${role.toLowerCase()}/support-tickets`, { method: "POST", body: JSON.stringify({ subject, description }) }),
  tenantMaintenanceRequests: () => apiRequest<SupportTicket[]>("/api/v1/tenant/maintenance-requests"),
  createMaintenanceRequest: (category: string, description: string) => apiRequest<SupportTicket>("/api/v1/tenant/support-tickets", {
    method: "POST",
    body: JSON.stringify({ subject: `${category} maintenance`, category: "MAINTENANCE", description }),
  }),
  ownerMaintenanceRequests: () => apiRequest<SupportTicket[]>("/api/v1/owner/maintenance-requests"),
  updateMaintenanceRequest: (id: string, status: "OPEN" | "IN_PROGRESS" | "RESOLVED") => apiRequest<SupportTicket>(`/api/v1/owner/maintenance-requests/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  }),
  adminSupportTickets: () => apiRequest<SupportTicket[]>("/api/v1/admin/support-tickets"),
  markNotificationsRead: () => apiRequest<void>("/api/v1/notifications/read-all", { method: "PATCH" }),
  markNotificationRead: (id: string) => apiRequest<void>(`/api/v1/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" }),
};
