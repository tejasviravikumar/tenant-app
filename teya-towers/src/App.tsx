import { useEffect, useState, type ReactNode } from "react";
import { api, backendUrlIsConfigured, login, logout, restoreLogin, type AdminCreatedAccount, type AdminTenant, type AdminTenantCredentials, type ApiRole, type ApiUser, type OwnerPropertyData, type PaymentSubmission, type QrCode, type RentRecord, type SupportTicket, type TenantPaymentsData } from "./services/api";

type Role = "Tenant" | "Owner" | "Admin";
type Panel = {
  title: string;
  description: string;
  icon?: IconName;
  rows?: [string, string][];
  rowActions?: (() => void)[];
  fields?: { label: string; placeholder?: string; options?: string[]; type?: "text" | "date"; min?: string; required?: boolean }[];
  primaryLabel?: string;
  successMessage?: string;
  onPrimary?: (values: Record<string, string>) => void | Promise<void>;
};
type OpenPanel = (panel: Panel) => void;
type IconName =
  | "home"
  | "wallet"
  | "tool"
  | "user"
  | "building"
  | "activity"
  | "users"
  | "support"
  | "bell"
  | "arrow"
  | "check"
  | "plus"
  | "calendar"
  | "download"
  | "camera"
  | "close"
  | "chevron"
  | "shield"
  | "clock"
  | "card"
  | "chart"
  | "spark"
  | "logout";

const paths: Record<IconName, ReactNode> = {
  home: (
    <>
      <path d="m3 10 9-7 9 7" />
      <path d="M5 9v11h14V9M9 20v-6h6v6" />
    </>
  ),
  wallet: (
    <>
      <rect x="3" y="6" width="18" height="14" rx="3" />
      <path d="M16 10h5v6h-5a3 3 0 0 1 0-6ZM6 6V4h11v2" />
    </>
  ),
  tool: (
    <>
      <path d="M14.7 6.3a4 4 0 0 0-5-5L12 3.6 8.4 7.2 6.1 4.9a4 4 0 0 0 5 5L4 17l3 3 7.1-7.1a4 4 0 0 0 5-5l-2.3 2.3-3.6-3.6 1.5-1.5Z" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  building: (
    <>
      <path d="M4 21V4h11v17M15 9h5v12M8 8h3M8 12h3M8 16h3M18 13v4" />
    </>
  ),
  activity: <path d="M3 12h4l2.3-6 4.2 12 2.2-6H21" />,
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
    </>
  ),
  support: (
    <>
      <path d="M4 14a8 8 0 1 1 16 0" />
      <path d="M4 14v4h4v-6H4M20 14v4h-4v-6h4M16 20c-1 1-2.2 1-4 1" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),
  arrow: (
    <>
      <path d="M5 12h14M14 7l5 5-5 5" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" />
    </>
  ),
  camera: (
    <>
      <path d="M14.5 5 13 3h-2L9.5 5H5a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3h-4.5Z" />
      <circle cx="12" cy="13" r="4" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  shield: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M3 10h18M7 15h3" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20V7" />
    </>
  ),
  spark: (
    <>
      <path d="m12 3 1.3 4.2L17 9l-3.7 1.8L12 15l-1.3-4.2L7 9l3.7-1.8L12 3ZM19 15l.7 2.3L22 18.5l-2.3 1.2L19 22l-.7-2.3-2.3-1.2 2.3-1.2L19 15Z" />
    </>
  ),
  logout: (
    <>
      <path d="M10 17l5-5-5-5M15 12H3" />
      <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
    </>
  ),
};

function Icon({
  name,
  size = 20,
  stroke = 1.8,
}: {
  name: IconName;
  size?: number;
  stroke?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

const roleTabs: Record<Role, { label: string; icon: IconName }[]> = {
  Tenant: [
    { label: "Home", icon: "home" },
    { label: "Payments", icon: "wallet" },
    { label: "Requests", icon: "tool" },
    { label: "Profile", icon: "user" },
  ],
  Owner: [
    { label: "Overview", icon: "chart" },
    { label: "Property", icon: "building" },
    { label: "Payments", icon: "wallet" },
    { label: "Requests", icon: "tool" },
    { label: "Profile", icon: "user" },
  ],
  Admin: [
    { label: "Dashboard", icon: "chart" },
    { label: "Users", icon: "users" },
    { label: "Support", icon: "support" },
    { label: "System Health", icon: "activity" },
    { label: "Profile", icon: "user" },
  ],
};

function Header({ role, unreadCount, onLogout, onNotifications }: { role: Role; unreadCount: number; onLogout: () => void; onNotifications: () => void }) {
  return (
    <header className="header">
      <div className="brand">
        <div className="brand-mark">T</div>
        <div>
          <p>Teya Towers</p>
        </div>
      </div>
      <div className="header-actions">
        <button className="role-button" disabled aria-label={role + " account"}>
          {role}<Icon name="shield" size={13} />
        </button>
        <button className="signout-button" onClick={onLogout} aria-label="Sign out" title="Sign out">
          <Icon name="logout" size={17} />
        </button>
        <button
          className="icon-button"
          aria-label="Notifications"
          onClick={onNotifications}
        >
          <Icon name="bell" size={19} />
          {unreadCount > 0 && <i>{unreadCount > 9 ? "9+" : unreadCount}</i>}
        </button>
      </div>
    </header>
  );
}
function BottomNav({
  role,
  active,
  setActive,
}: {
  role: Role;
  active: string;
  setActive: (v: string) => void;
}) {
  return (
    <nav
      className="bottom-nav"
      aria-label={`${role} navigation`}
      style={{ gridTemplateColumns: `repeat(${roleTabs[role].length}, 1fr)` }}
    >
      {roleTabs[role].map((tab) => (
        <button
          key={tab.label}
          className={active === tab.label ? "active" : ""}
          onClick={() => setActive(tab.label)}
        >
          <span className="nav-icon">
            <Icon name={tab.icon} size={21} />
          </span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}

function SectionTitle({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {action && <button onClick={onAction}>{action}</button>}
    </div>
  );
}

function Status({
  children,
  tone = "blue",
}: {
  children: ReactNode;
  tone?: "blue" | "green" | "amber" | "red";
}) {
  return <span className={`status ${tone}`}>{children}</span>;
}

function TenantHome({
  navigate,
  pay,
  openPanel,
  payments,
  user,
}: {
  navigate: (v: string) => void;
  pay: () => void;
  openPanel: OpenPanel;
  payments: TenantPaymentsData | null;
  user: ApiUser;
}) {
  const balance = payments?.rentRecords.reduce((total, rent) => total + rent.balance, 0) ?? 0;
  const nextRent = payments?.rentRecords[0];
  const latestPayment = payments?.submissions[0];
  const initials = user.fullName.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="page">
      <div className="greeting card-enter">
        <div>
          <span>YOUR HOME</span>
          <h1>Welcome back, {user.fullName}</h1>
          <p>View your rent and payment updates.</p>
        </div>
        <div className="avatar">{initials}</div>
      </div>
      <section className="balance-card card-enter delay-1">
        <div className="balance-top">
          <span><Icon name="calendar" size={16} /> {nextRent?.billingPeriod ?? "Rent balance"}</span>
          <Status tone={balance > 0 ? "amber" : "green"}>{balance > 0 ? "Payment due" : "Up to date"}</Status>
        </div>
        <p className="eyebrow">AMOUNT DUE</p>
        <h2>{formatMoney(balance)}</h2>
        <p className="subtle">{nextRent ? `${nextRent.billingPeriod} rent period` : "Your current outstanding rent balance"}</p>
        <button className="primary light" onClick={pay}>
          View payment options <Icon name="arrow" size={18} />
        </button>
        <small><Icon name="shield" size={13} /> Pay externally by UPI and upload proof</small>
      </section>
      <div className="quick-grid card-enter delay-2">
        <button onClick={() => navigate("Payments")}>
          <span>
            <Icon name="download" />
          </span>
          <b>Payment history</b>
          <small>Status and remarks</small>
        </button>
        <button onClick={() => navigate("Requests")}>
          <span>
            <Icon name="tool" />
          </span>
          <b>Get help</b>
          <small>Raise a request</small>
        </button>
        <button onClick={() => navigate("Home")}>
          <span>
            <Icon name="building" />
          </span>
          <b>My house</b>
          <small>{nextRent?.houseCode ?? "Not assigned"}</small>
        </button>
      </div>
      <SectionTitle title="Your rent account" action="View details" onAction={() => openPanel({
        title: nextRent?.houseCode ? `${nextRent.houseCode} rent account` : "Rent account",
        description: nextRent ? `${nextRent.billingPeriod} rent details from your account.` : "No rent record is linked to your account yet.",
        icon: "building",
        rows: nextRent ? [["House", nextRent.houseCode], ["Rent due", formatMoney(nextRent.amountDue, nextRent.currency)], ["Amount paid", formatMoney(nextRent.amountPaid, nextRent.currency)], ["Balance", formatMoney(nextRent.balance, nextRent.currency)], ["Due date", nextRent.dueDate]] : [["Status", "No rent record available"]],
      })} />
      <article className="home-card card-enter delay-3">
        <div className="floor-visual"><span>{nextRent?.houseCode ?? "—"}</span><div className="window-row"><i /><i /><i /></div></div>
        <div>
          <Status tone={nextRent ? (nextRent.balance > 0 ? "amber" : "green") : "blue"}>{nextRent ? (nextRent.balance > 0 ? "Payment due" : "Up to date") : "Not assigned"}</Status>
          <h3>{nextRent?.houseCode ? `House ${nextRent.houseCode}` : "Rent account not available"}</h3>
          <p>{nextRent ? `${nextRent.billingPeriod} · Due ${nextRent.dueDate}` : "Your house and rent information will appear here when linked."}</p>
          <div className="mini-row"><span>Rent due <b>{nextRent ? formatMoney(nextRent.amountDue, nextRent.currency) : "—"}</b></span><span>Balance <b>{formatMoney(nextRent?.balance ?? 0, nextRent?.currency ?? "INR")}</b></span></div>
        </div>
      </article>
      <SectionTitle title="Payment status" action="View payments" onAction={() => navigate("Payments")} />
      <button className="update-row" onClick={() => navigate("Payments")}>
        <span className="soft-icon"><Icon name={latestPayment?.status === "VERIFIED" ? "check" : "clock"} /></span>
        <span>
          <b>{latestPayment ? `Payment ${latestPayment.status.toLowerCase()}` : "No payment submission yet"}</b>
          <small>{latestPayment ? `${latestPayment.billingPeriod} rent · ${latestPayment.status}${latestPayment.rejectionReason ? ` · ${latestPayment.rejectionReason}` : latestPayment.ownerRemarks ? ` · ${latestPayment.ownerRemarks}` : ""}` : "Your submission status and owner remarks will appear here."}</small>
        </span>
        <time>{latestPayment ? new Date(latestPayment.submittedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit" }) : "—"}</time>
      </button>
    </div>
  );
}

function formatMoney(amount: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
}

function formatDateTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

function minimumMoveOutDate() {
  const min = new Date();
  min.setDate(min.getDate() + 30);
  const year = min.getFullYear();
  const month = String(min.getMonth() + 1).padStart(2, "0");
  const day = String(min.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Payments({
  data,
  loading,
  error,
  onRefresh,
  openPay,
}: {
  data: TenantPaymentsData | null;
  loading: boolean;
  error: string;
  onRefresh: () => void;
  openPay: (rent: RentRecord) => void;
}) {
  const [tab, setTab] = useState("History");
  const [selectedRentId, setSelectedRentId] = useState("");
  const rentRecords = data?.rentRecords ?? [];
  const selectedRent = rentRecords.find((record) => record.id === selectedRentId) ?? rentRecords[0] ?? null;
  const totalDue = rentRecords.reduce((total, record) => total + record.balance, 0);

  useEffect(() => {
    if (rentRecords.length && !rentRecords.some((record) => record.id === selectedRentId)) {
      setSelectedRentId(rentRecords[0].id);
    }
  }, [rentRecords, selectedRentId]);

  return (
    <div className="page">
      <div className="page-heading">
        <span>MY FINANCES</span>
        <h1>Payments</h1>
        <p>Pay externally by UPI; the owner usually reviews proofs within 1-2 days.</p>
      </div>
      <section className="amount-card">
        <div>
          <p>Amount due</p>
          <h2>{formatMoney(totalDue)}</h2>
          <small>{selectedRent ? selectedRent.billingPeriod + " rent period" : "No rent balance due"}</small>
        </div>
        <button className="primary compact" onClick={() => selectedRent && openPay(selectedRent)} disabled={!selectedRent}>
          Pay by UPI
        </button>
      </section>
      {selectedRent && rentRecords.length > 1 && (
        <label className="rent-period-picker">
          Rent period
          <select value={selectedRent.id} onChange={(event) => setSelectedRentId(event.target.value)}>
            {rentRecords.map((rent) => <option key={rent.id} value={rent.id}>{rent.billingPeriod} · {formatMoney(rent.balance)} due</option>)}
          </select>
        </label>
      )}
      <div className="rent-breakdown">
        <span>Selected period <b>{selectedRent?.billingPeriod ?? "—"}</b></span>
        <span>Balance due <b>{formatMoney(selectedRent?.balance ?? 0)}</b></span>
        <span>Due date <b>{selectedRent?.dueDate ?? "—"}</b></span>
      </div>
      <section className="owner-qr-card">
        <div>
          <b>Owner’s UPI QR code</b>
          <small>Scan it with any UPI app, pay externally, then upload the transaction screenshot.</small>
          {data?.qrCode?.upiId && <small className="upi-id">UPI ID · {data.qrCode.upiId}</small>}
        </div>
        {data?.qrCode ? <img className="qr-image" src={data.qrCode.imageUrl} alt="Owner's UPI QR code" /> : <div className="qr-empty">QR code not configured</div>}
      </section>
      {error && <div className="api-error"><span>{error}</span><button onClick={onRefresh}>Retry</button></div>}
      <div className="segmented">
        {["History", "Charges", "Deposit"].map((item) => (
          <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item}</button>
        ))}
      </div>
      <SectionTitle title={tab === "History" ? "Payment history" : tab === "Charges" ? "Rent balance" : "Deposit details"} />
      {loading ? <div className="list-card empty-state">Loading payment details…</div> : null}
      {!loading && tab === "History" && (
        <div className="list-card">
          {data?.submissions.length ? data.submissions.map((payment) => (
            <article className="payment-row connected-payment-row" key={payment.id}>
              <span className={"transaction-icon " + (payment.status === "VERIFIED" ? "done" : "")}><Icon name={payment.status === "VERIFIED" ? "check" : "clock"} size={18} /></span>
              <span>
                <b>{payment.billingPeriod} rent</b>
                <small>Submitted {formatDateTime(payment.submittedAt)}</small>
                {payment.ownerRemarks && <small>Owner note: {payment.ownerRemarks}</small>}
                {payment.rejectionReason && <small>Owner reason: {payment.rejectionReason}</small>}
              </span>
              <span className="payment-amount"><b>{formatMoney(payment.amount)}</b><small className={payment.status === "VERIFIED" ? "paid" : payment.status === "REJECTED" ? "rejected" : "due"}>{payment.status}</small></span>
            </article>
          )) : <div className="empty-state">No payment submissions yet.</div>}
        </div>
      )}
      {!loading && tab === "Charges" && (
        <div className="list-card detail-list">
          {rentRecords.length ? rentRecords.map((rent) => <div key={rent.id}><span>{rent.billingPeriod}<small>Rent due by {rent.dueDate}</small></span><b>{formatMoney(rent.balance)} due</b></div>) : <div><span>No rent records are assigned yet.</span></div>}
        </div>
      )}
      {!loading && tab === "Deposit" && <div className="deposit-card"><span className="soft-icon"><Icon name="shield" /></span><div><p>Advance / security deposit</p><h3>{data?.securityDepositAmount == null ? "Not recorded" : formatMoney(data.securityDepositAmount)}</h3><small>{data?.securityDepositAmount == null ? "Your owner has not recorded a deposit for this assignment yet." : "Amount recorded by your owner during tenant approval."}</small></div></div>}
    </div>
  );
}

function OwnerPayments({
  submissions,
  qrCode,
  loading,
  error,
  onRefresh,
  onQrUpload,
  onReview,
  onHistory,
}: {
  submissions: PaymentSubmission[];
  qrCode: QrCode | null;
  loading: boolean;
  error: string;
  onRefresh: () => void;
  onQrUpload: (file: File, upiId: string) => Promise<void>;
  onReview: (id: string, decision: "VERIFIED" | "REJECTED", remarks: string) => Promise<void>;
  onHistory: (id: string) => Promise<{ events: { action: string; actorName: string; remarks: string | null; occurredAt: string }[] }>;
}) {
  const [filter, setFilter] = useState<"PENDING" | "VERIFIED" | "REJECTED">("PENDING");
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [upiId, setUpiId] = useState(qrCode?.upiId ?? "");
  const [editingQr, setEditingQr] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [remarks, setRemarks] = useState<Record<string, string>>({});
  const [histories, setHistories] = useState<Record<string, { action: string; actorName: string; remarks: string | null; occurredAt: string }[]>>({});
  const [localError, setLocalError] = useState("");
  const [uploadingQr, setUploadingQr] = useState(false);
  const visible = submissions.filter((item) => item.status === filter);

  useEffect(() => {
    setUpiId(qrCode?.upiId ?? "");
  }, [qrCode?.upiId]);

  const uploadQr = async () => {
    if (!qrFile) { setLocalError("Choose a QR image first."); return; }
    setUploadingQr(true);
    setLocalError("");
    try { await onQrUpload(qrFile, upiId.trim()); setQrFile(null); setEditingQr(false); }
    catch (reason) { setLocalError(reason instanceof Error ? reason.message : "QR upload failed."); }
    finally { setUploadingQr(false); }
  };

  const review = async (id: string, decision: "VERIFIED" | "REJECTED") => {
    const note = (remarks[id] ?? "").trim();
    if (decision === "REJECTED" && note.length < 3) { setLocalError("Enter a rejection reason with at least 3 characters."); return; }
    setBusyId(id);
    setLocalError("");
    try { await onReview(id, decision, note); }
    catch (reason) { setLocalError(reason instanceof Error ? reason.message : "The payment could not be reviewed."); }
    finally { setBusyId(""); }
  };

  const showHistory = async (id: string) => {
    try {
      const history = await onHistory(id);
      setHistories((current) => ({ ...current, [id]: history.events }));
    } catch (reason) {
      setLocalError(reason instanceof Error ? reason.message : "Verification history could not be loaded.");
    }
  };

  return (
    <div className="page">
      <div className="page-heading"><span>PROPERTY FINANCES</span><h1>Payments</h1><p>Review submitted proofs and manage your UPI QR code.</p></div>
      {(error || localError) && <div className="api-error"><span>{localError || error}</span><button onClick={() => { setLocalError(""); onRefresh(); }}>Retry</button></div>}
      <div className="segmented owner-payment-filters">
        {(["PENDING", "VERIFIED", "REJECTED"] as const).map((status) => <button key={status} className={filter === status ? "active" : ""} onClick={() => setFilter(status)}>{status}</button>)}
      </div>
      <SectionTitle title={filter === "PENDING" ? "Awaiting verification" : filter === "VERIFIED" ? "Verified payments" : "Rejected submissions"} action="Refresh" onAction={onRefresh} />
      {loading ? <div className="list-card empty-state">Loading submissions…</div> : null}
      {!loading && visible.length === 0 && <div className="list-card empty-state">No {filter.toLowerCase()} submissions.</div>}
      {!loading && visible.map((payment) => (
        <article className="owner-submission-card" key={payment.id}>
          <div className="owner-submission-top"><span className={"status " + (payment.status === "VERIFIED" ? "green" : payment.status === "REJECTED" ? "red" : "amber")}>{payment.status}</span><b>{formatMoney(payment.amount)}</b></div>
          <p><b>{payment.tenantName ?? "Tenant"}</b> · {payment.houseCode} · {payment.billingPeriod}</p>
          <small>Submitted {formatDateTime(payment.submittedAt)} · paid {payment.paidOn}</small>
          {payment.proofUrl && <a className="proof-link" href={payment.proofUrl} target="_blank" rel="noreferrer"><img src={payment.proofUrl} alt="Payment proof from tenant" /></a>}
          {payment.ownerRemarks && <p className="owner-note">Owner note: {payment.ownerRemarks}</p>}
          {payment.rejectionReason && <p className="owner-note">Rejection reason: {payment.rejectionReason}</p>}
          {payment.status === "PENDING" && <>
            <label className="field-label" htmlFor={"remarks-" + payment.id}>Owner note or rejection reason</label>
            <textarea id={"remarks-" + payment.id} value={remarks[payment.id] ?? ""} onChange={(event) => setRemarks((current) => ({ ...current, [payment.id]: event.target.value }))} placeholder="Required when rejecting" />
            <div className="verification-actions"><button className="primary compact" disabled={busyId === payment.id} onClick={() => void review(payment.id, "VERIFIED")}>{busyId === payment.id ? "Saving…" : "Approve"}</button><button className="reject-button" disabled={busyId === payment.id} onClick={() => void review(payment.id, "REJECTED")}>Reject</button></div>
          </>}
          <button className="history-button" onClick={() => void showHistory(payment.id)}>Verification history</button>
          {histories[payment.id] && <div className="verification-history">{histories[payment.id].map((event, index) => <div key={payment.id + event.action + index}><b>{event.action}</b><small>{event.actorName} · {formatDateTime(event.occurredAt)}</small>{event.remarks && <small>{event.remarks}</small>}</div>)}</div>}
        </article>
      ))}
      <SectionTitle title="Payment setup" />
      <section className={`owner-qr-card owner-qr-manage${qrCode && !editingQr ? " saved-qr-card" : ""}`}>
        {qrCode && !editingQr ? <>
          <div className="saved-qr-info"><span className="saved-qr-status"><Icon name="check" size={14} /> Active payment QR</span><b>Your UPI QR code</b><small>Tenants can use this code from their Payments screen.</small>{qrCode.upiId && <small className="upi-id">UPI ID ? {qrCode.upiId}</small>}<button className="secondary edit-qr-button" type="button" onClick={() => { setUpiId(qrCode.upiId ?? ""); setQrFile(null); setEditingQr(true); }}>Edit QR</button></div>
          <img className="qr-image" src={qrCode.imageUrl} alt="Current owner UPI QR code" />
        </> : loading && !qrCode ? <div className="qr-empty">Loading saved QR code?</div> : <>
          <div className="qr-editor-heading"><b>{qrCode ? "Edit payment QR" : "Add a payment QR"}</b><small>{qrCode ? "Upload a replacement QR and update its UPI ID." : "Tenants will see this code on their Payments screen."}</small></div>
          <label className="field-label" htmlFor="owner-upi-id">UPI ID</label>
          <input id="owner-upi-id" className="text-field" value={upiId} onChange={(event) => setUpiId(event.target.value)} placeholder="name@bank" />
          <label className="photo-button qr-upload-label"><span className="soft-icon"><Icon name="camera" /></span><span><b>{qrFile?.name ?? (qrCode ? "Choose replacement QR" : "Choose QR image")}</b><small>PNG, JPEG or WebP</small></span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setQrFile(event.target.files?.[0] ?? null)} /></label>
          <div className="qr-editor-actions"><button className="primary compact" type="button" onClick={() => void uploadQr()} disabled={uploadingQr}>{uploadingQr ? "Uploading?" : qrCode ? "Save changes" : "Save QR code"}</button>{qrCode && <button className="secondary" type="button" onClick={() => { setEditingQr(false); setQrFile(null); setUpiId(qrCode.upiId ?? ""); }}>Cancel</button>}</div>
          {qrCode && <img className="qr-image qr-preview" src={qrCode.imageUrl} alt="Current owner UPI QR code" />}
        </>}
      </section>
    </div>
  );
}
function Maintenance({
  openRequest,
  openPanel,
  requests,
  loading,
  error,
  onRefresh,
}: {
  openRequest: () => void;
  openPanel: OpenPanel;
  requests: SupportTicket[];
  loading: boolean;
  error: string;
  onRefresh: () => void;
}) {
  return (
    <div className="page">
      <div className="page-heading">
        <span>HELP CENTRE</span>
        <h1>Requests</h1>
        <p>Home maintenance and technical support, clearly separated.</p>
      </div>
      <button className="new-request" onClick={openRequest}>
        <span>
          <Icon name="plus" />
        </span>
        <div>
          <b>New maintenance request</b>
          <small>Describe the issue and choose a category</small>
        </div>
        <Icon name="arrow" />
      </button>
      <SectionTitle title="Your maintenance requests" action="Refresh" onAction={onRefresh} />
      {error && <div className="api-error" role="alert"><span>{error}</span><button type="button" onClick={onRefresh}>Retry</button></div>}
      {loading ? <div className="list-card empty-state">Loading maintenance requests...</div> : requests.length === 0 ? <div className="list-card empty-state">You have not submitted any maintenance requests.</div> : requests.map((request) => (
        <article className="ticket-card" key={request.id}>
          <div className="ticket-top"><span className="soft-icon"><Icon name="tool" /></span><Status tone={request.status === "RESOLVED" ? "green" : request.status === "IN_PROGRESS" ? "blue" : "amber"}>{request.status.replace("_", " ")}</Status></div>
          <h3>{request.subject}</h3>
          <p>Raised {formatDateTime(request.createdAt)}</p>
          <p>{request.description}</p>
          <button className="secondary" type="button" onClick={() => openPanel({ title: request.subject, description: `Request status: ${request.status.replace("_", " ")}`, icon: "tool", rows: [["Request ID", request.id], ["Raised", formatDateTime(request.createdAt)], ["Details", request.description]] })}>View request</button>
        </article>
      ))}      <SectionTitle title="Moving out?" />
      <section className="move-card">
        <div>
          <h3>Plan your move-out</h3>
          <p>Request approval, schedule inspection and track your deposit refund.</p>
          <button
            onClick={() =>
              openPanel({
                title: "Start move-out request",
                description: "Your owner will review the date before an inspection is scheduled.",
                icon: "building",
                fields: [
                  { label: "Preferred move-out date", type: "date", min: minimumMoveOutDate(), required: true },
                  { label: "Notes", placeholder: "Anything your owner should know" },
                ],
                primaryLabel: "Send for approval",
                successMessage: "Move-out request sent to the owner",
                onPrimary: async (values) => { await api.createMoveOutRequest(values["Preferred move-out date"], values.Notes ?? ""); },
              })
            }
          >
            Start request <Icon name="arrow" size={16} />
          </button>
        </div>
        <div className="move-art">
          <Icon name="building" size={42} />
        </div>
      </section>
      <SectionTitle title="App or payment issue?" />
      <button
        className="technical-support"
        onClick={() =>
          openPanel({
            title: "Contact technical support",
            description: "For app access and payment verification issues.",
            icon: "support",
            fields: [
              {
                label: "Issue type",
                options: ["App issue", "Login issue", "Payment verification"],
              },
              { label: "What happened?", placeholder: "Describe the technical issue" },
            ],
            primaryLabel: "Submit ticket",
            successMessage: "Technical support ticket submitted",
            onPrimary: async (values) => { await api.createSupportTicket("TENANT", values["Issue type"] ?? "Technical support", values["What happened?"] ?? ""); },
          })
        }
      >
        <span className="soft-icon">
          <Icon name="support" />
        </span>
        <span>
          <b>Contact technical support</b>
          <small>App access and payment verification</small>
        </span>
        <Icon name="chevron" />
      </button>
    </div>
  );
}

function OwnerMaintenance({
  requests,
  loading,
  error,
  onRefresh,
  onStatusChange,
}: {
  requests: SupportTicket[];
  loading: boolean;
  error: string;
  onRefresh: () => void;
  onStatusChange: (request: SupportTicket, status: "IN_PROGRESS" | "RESOLVED") => void;
}) {
  return <div className="page">
    <div className="page-heading"><span>PROPERTY SUPPORT</span><h1>Maintenance requests</h1><p>Review tenant requests and keep tenants updated as work progresses.</p></div>
    {error && <div className="api-error" role="alert"><span>{error}</span><button type="button" onClick={onRefresh}>Retry</button></div>}
    <SectionTitle title="Tenant requests" action="Refresh" onAction={onRefresh} />
    {loading ? <div className="list-card empty-state">Loading maintenance requests...</div> : requests.length === 0 ? <div className="list-card empty-state">No tenant maintenance requests yet.</div> : requests.map((request) => <article className="ticket-card" key={request.id}>
      <div className="ticket-top"><span><b>{request.requesterName}</b> · {request.requesterEmail}</span><Status tone={request.status === "RESOLVED" ? "green" : request.status === "IN_PROGRESS" ? "blue" : "amber"}>{request.status.replace("_", " ")}</Status></div>
      <h3>{request.subject}</h3><p>Raised {formatDateTime(request.createdAt)}</p><p>{request.description}</p>
      {request.status === "OPEN" && <button className="primary compact" type="button" onClick={() => onStatusChange(request, "IN_PROGRESS")}>Mark in progress</button>}
      {request.status === "IN_PROGRESS" && <button className="primary compact" type="button" onClick={() => onStatusChange(request, "RESOLVED")}>Mark resolved</button>}
    </article>)}
  </div>;
}

function OwnerOverview({
  navigate,
  openPanel,
  user,
  submissions,
  loading,
}: {
  navigate: (v: string) => void;
  openPanel: OpenPanel;
  user: ApiUser;
  submissions: PaymentSubmission[];
  loading: boolean;
}) {
  const pending = submissions.filter((payment) => payment.status === "PENDING");
  const verified = submissions.filter((payment) => payment.status === "VERIFIED");
  const pendingAmount = pending.reduce((total, payment) => total + payment.amount, 0);
  const verifiedAmount = verified.reduce((total, payment) => total + payment.amount, 0);
  const initials = user.fullName.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const houseCodes = [...new Set(submissions.map((payment) => payment.houseCode).filter(Boolean))];
  return (
    <div className="page">
      <div className="greeting">
        <div>
          <span>PORTFOLIO OVERVIEW</span>
          <h1>Welcome, {user.fullName}</h1>
          <p>Payment activity for your property.</p>
        </div>
        <div className="avatar">{initials}</div>
      </div>
      <section className="owner-hero">
        <div className="owner-hero-top">
          <span>Payment review summary</span>
          <Status tone={pending.length ? "amber" : "green"}>{pending.length ? "Review needed" : "Up to date"}</Status>
        </div>
        <h2>{formatMoney(verifiedAmount)} <small>verified</small></h2>
        <div className="meter"><i style={{ width: `${submissions.length ? Math.round((verified.length / submissions.length) * 100) : 0}%` }} /></div>
        <div className="hero-stats">
          <span><b>{verified.length}</b>Verified</span>
          <span><b>{pending.length}</b>Pending</span>
          <span><b>{formatMoney(pendingAmount)}</b>Awaiting review</span>
        </div>
      </section>
      <div className="quick-grid owner-actions">
        <button onClick={() => navigate("Property")}>
          <span><Icon name="users" /></span>
          <b>Manage property</b>
          <small>View house assignments</small>
        </button>
        <button onClick={() => openPanel({
          title: "Add a charge",
          description: "Create a one-time charge for a house.",
          icon: "plus",
          fields: [
            { label: "House", options: houseCodes.length ? houseCodes : ["No linked houses"] },
            { label: "Amount", placeholder: "Enter amount" },
            { label: "Reason", placeholder: "Describe the charge" },
          ],
          primaryLabel: "Add charge",
          successMessage: "Charge added successfully",
        })}>
          <span><Icon name="plus" /></span>
          <b>Add charge</b>
          <small>For a house</small>
        </button>
        <button onClick={() => navigate("Payments")}>
          <span><Icon name="wallet" /></span>
          <b>Review payment proofs</b>
          <small>Approve or reject submissions</small>
        </button>
      </div>
      <SectionTitle title="Recent payment submissions" action="View all" onAction={() => navigate("Payments")} />
      <div className="house-summary">
        {loading && <p className="empty-state">Loading payment submissions…</p>}
        {!loading && submissions.slice(0, 5).map((payment) => (
          <button key={payment.id} onClick={() => navigate("Payments")}>
            <span className="house-code">{payment.houseCode}</span>
            <span>
              <b>{payment.tenantName ?? "Tenant"}</b>
              <small>{payment.billingPeriod} · {formatMoney(payment.amount, payment.currency)}</small>
            </span>
            <Status tone={payment.status === "VERIFIED" ? "green" : payment.status === "REJECTED" ? "red" : "amber"}>{payment.status}</Status>
          </button>
        ))}
        {!loading && submissions.length === 0 && <p className="empty-state">No payment submissions yet.</p>}
      </div>
    </div>
  );
}
function Houses() {
  const [property, setProperty] = useState<OwnerPropertyData | null>(null);
  const [selected, setSelected] = useState("All");
  const [selectedTenantId, setSelectedTenantId] = useState("");
  const [editingRentHouse, setEditingRentHouse] = useState<OwnerPropertyData["houses"][number] | null>(null);
  const [houseCode, setHouseCode] = useState("");
  const [securityDepositAmount, setSecurityDepositAmount] = useState("");
  const [monthlyRent, setMonthlyRent] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [editMonthlyRent, setEditMonthlyRent] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [approvalMessage, setApprovalMessage] = useState("");
  const loadProperty = async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
      setError("");
    }
    try { setProperty(await api.ownerProperty()); }
    catch (reason) {
      if (showLoading) setError(reason instanceof Error ? reason.message : "Property details could not be loaded.");
    }
    finally { if (showLoading) setLoading(false); }
  };
  useEffect(() => {
    void loadProperty();
    const refresh = () => { if (document.visibilityState === "visible") void loadProperty(false); };
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, []);
  const houses = property?.houses ?? [];
  const available = houses.filter((house) => !house.tenantId);
  const occupied = houses.filter((house) => Boolean(house.tenantId));
  const rentTotal = occupied.reduce((sum, house) => sum + house.rentAmount, 0);
  const outstanding = occupied.reduce((sum, house) => sum + house.balance, 0);
  const visible = houses.filter((house) => selected === "All" || (selected === "Vacant" ? !house.tenantId : Boolean(house.tenantId)));
  const selectTenant = (tenantId: string) => {
    setSelectedTenantId(tenantId);
    setEditingRentHouse(null);
    setApprovalMessage("");
    setHouseCode(available[0]?.houseCode ?? "");
    setSecurityDepositAmount("");
    setMonthlyRent("");
    setDueDate(todayInIndia());
    setError("");
  };
  const selectRentEdit = (house: OwnerPropertyData["houses"][number]) => {
    setSelectedTenantId("");
    setEditingRentHouse(house);
    setEditMonthlyRent(String(house.rentAmount || ""));
    setEditDueDate(house.dueDate && house.dueDate >= todayInIndia() ? house.dueDate : todayInIndia());
    setError("");
  };
  const approve = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedTenantId) return;
    setSaving(true);
    setError("");
    try {
      const approvedName = selectedTenant?.fullName ?? "Tenant";
      const updated = await api.approveTenant(selectedTenantId, houseCode, Number(securityDepositAmount), Number(monthlyRent), dueDate);
      setApprovalMessage(`${approvedName} is approved and assigned to ${houseCode}. Their first rent record is ready.`);
      setProperty(updated);
      setSelectedTenantId("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Tenant approval could not be saved.");
    } finally { setSaving(false); }
  };
  const updateRent = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingRentHouse) return;
    setSaving(true);
    setError("");
    try {
      const code = editingRentHouse.houseCode;
      setProperty(await api.updateHouseRent(code, Number(editMonthlyRent), editDueDate));
      setApprovalMessage(`Rent and due date updated for ${code}. The tenant has been notified.`);
      setEditingRentHouse(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Rent details could not be updated.");
    } finally { setSaving(false); }
  };
  const selectedTenant = property?.pendingTenants.find((tenant) => tenant.id === selectedTenantId);
  return (
    <div className="page">
      <div className="page-heading">
        <span>PROPERTY MANAGEMENT</span>
        <h1>Property</h1>
        <p>Review tenant profiles, occupancy, and house assignments.</p>
      </div>
      {error && <div className="api-error" role="alert"><span>{error}</span><button onClick={() => void loadProperty()}>Retry</button></div>}
      <div className="occupancy-strip">
        <div><b>{occupied.length}/{houses.length}</b><span>Occupied</span></div>
        <div><b>{formatMoney(rentTotal)}</b><span>Monthly rent</span></div>
        <div><b>{formatMoney(outstanding)}</b><span>Outstanding</span></div>
      </div>
      {approvalMessage && <div className="approval-success"><span className="approval-success-icon"><Icon name="check" size={16} /></span><span><b>Tenant approved</b><small>{approvalMessage}</small></span><button type="button" onClick={() => setApprovalMessage("")} aria-label="Dismiss approval message"><Icon name="close" size={15} /></button></div>}
      <SectionTitle title="Tenant profiles awaiting approval" />
      {loading && <div className="list-card empty-state">Loading tenant profiles…</div>}
      {!loading && property?.pendingTenants.length === 0 && <div className="list-card empty-state">No tenant profiles are waiting for approval.</div>}
      {!loading && property?.pendingTenants.map((tenant) => (
        <article className="owner-submission-card" key={tenant.id}>
          <div className="pending-tenant-person">
            <span className="pending-tenant-avatar">{tenant.fullName.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span>
            <span className="pending-tenant-identity"><b>{tenant.fullName}</b><small>Username: {tenant.username}</small><small>{tenant.email}</small></span>
            <Status tone="amber">Pending</Status>
          </div>
          <div className="pending-tenant-phone"><Icon name="user" size={14} /><span>{tenant.phone ?? "Phone number not provided"}</span></div>
          <button className="primary compact approve-tenant-trigger" onClick={() => selectTenant(tenant.id)} disabled={!available.length}>Approve <Icon name="arrow" size={15} /></button>
        </article>
      ))}
      {selectedTenant && <div className="approval-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedTenantId(""); }}>
        <form className="tenant-approval-popup" role="dialog" aria-modal="true" aria-labelledby="approval-dialog-title" onSubmit={(event) => void approve(event)}>
          <button className="approval-popup-close" type="button" aria-label="Close" onClick={() => setSelectedTenantId("")}><Icon name="close" size={16} /></button>
          <span className="approval-popup-kicker">TENANT APPROVAL</span>
          <h2 id="approval-dialog-title">Approve</h2>
          <div className="approval-tenant-summary"><span className="pending-tenant-avatar">{selectedTenant.fullName.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span><span><b>{selectedTenant.fullName}</b><small>Username: {selectedTenant.username}</small><small>{selectedTenant.email}</small><small>{selectedTenant.phone ?? "Phone number not provided"}</small></span></div>
          <label className="panel-field approval-house-field"><span>Choose house</span><select required value={houseCode} onChange={(event) => setHouseCode(event.target.value)}>{available.map((house) => <option key={house.houseCode} value={house.houseCode}>{house.houseCode}</option>)}</select></label>
          <label className="panel-field approval-house-field"><span>Advance / security deposit (₹)</span><input required type="number" min="0" step="0.01" inputMode="decimal" value={securityDepositAmount} onChange={(event) => setSecurityDepositAmount(event.target.value)} placeholder="Enter deposit amount" /></label>
          <label className="panel-field approval-house-field"><span>Monthly rent (₹)</span><input required type="number" min="0.01" step="0.01" inputMode="decimal" value={monthlyRent} onChange={(event) => setMonthlyRent(event.target.value)} placeholder="Enter monthly rent" /></label>
          <label className="panel-field approval-house-field"><span>First rent due date</span><input required type="date" min={todayInIndia()} value={dueDate} onChange={(event) => setDueDate(event.target.value)} /></label>
          {!available.length && <div className="api-error">All houses already have an active tenant.</div>}
          <div className="approval-popup-actions"><button className="secondary" type="button" onClick={() => setSelectedTenantId("")}>Cancel</button><button className="primary compact" type="submit" disabled={saving || !available.length}>{saving ? "Approving?" : "Approve"}</button></div>
        </form>
      </div>}
      {editingRentHouse && <div className="approval-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditingRentHouse(null); }}>
        <form className="tenant-approval-popup" role="dialog" aria-modal="true" aria-labelledby="edit-rent-dialog-title" onSubmit={(event) => void updateRent(event)}>
          <button className="approval-popup-close" type="button" aria-label="Close" onClick={() => setEditingRentHouse(null)}><Icon name="close" size={16} /></button>
          <span className="approval-popup-kicker">RENT DETAILS</span>
          <h2 id="edit-rent-dialog-title">Edit rent for {editingRentHouse.houseCode}</h2>
          <p>The tenant will be notified when you save these changes.</p>
          <label className="panel-field approval-house-field"><span>Monthly rent</span><input required type="number" min="0.01" step="0.01" inputMode="decimal" value={editMonthlyRent} onChange={(event) => setEditMonthlyRent(event.target.value)} /></label>
          <label className="panel-field approval-house-field"><span>Next rent due date</span><input required type="date" min={todayInIndia()} value={editDueDate} onChange={(event) => setEditDueDate(event.target.value)} /></label>
          <div className="approval-popup-actions"><button className="secondary" type="button" onClick={() => setEditingRentHouse(null)}>Cancel</button><button className="primary compact" type="submit" disabled={saving}>{saving ? "Saving…" : "Save rent details"}</button></div>
        </form>
      </div>}
      <SectionTitle title="House assignments" />
      <div className="filter-row">{["All", "Occupied", "Vacant"].map((item) => <button key={item} className={selected === item ? "active" : ""} onClick={() => setSelected(item)}>{item} {item === "All" ? houses.length : item === "Occupied" ? occupied.length : houses.length - occupied.length}</button>)}</div>
      {loading ? <div className="list-card empty-state">Loading property details…</div> : <div className="house-grid">
        {visible.map((house) => <article className="house-tile" key={house.houseCode}>
          <div className="house-tile-head"><span>{house.houseCode}</span><Icon name="building" size={17} /></div>
          <small>{house.floorLabel}{house.positionLabel ? ` · ${house.positionLabel}` : ""}</small>
          <h3>{house.tenantName ?? "Vacant"}</h3>
          {house.tenantEmail && <small>{house.tenantEmail}</small>}
          {house.tenantPhone && <small>{house.tenantPhone}</small>}
          <Status tone={house.tenantId ? "green" : "blue"}>{house.tenantId ? "Occupied" : "Vacant"}</Status>
          {house.tenantId && <><div className="rent-line"><span>Rent {formatMoney(house.rentAmount)}<br />Deposit {formatMoney(house.securityDepositAmount ?? 0)}<br />Balance {formatMoney(house.balance)}<br />Due {house.dueDate ?? "Set due date"}</span><b>{house.billingPeriod ?? "Rent not set"}</b></div><button className="secondary compact" type="button" onClick={() => selectRentEdit(house)}>Edit rent and due date</button></>}
        </article>)}
        {!visible.length && <p className="empty-state">No houses match this filter.</p>}
      </div>}
    </div>
  );
}
function AdminDashboard({
  navigate,
  user,
}: {
  navigate: (v: string) => void;
  user: ApiUser;
}) {
  const initials = user.fullName.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="page">
      <div className="greeting">
        <div>
          <span>TECHNICAL OPERATIONS</span>
          <h1>Welcome, {user.fullName}</h1>
          <p>Service health metrics are not connected yet.</p>
        </div>
        <div className="avatar">{initials}</div>
      </div>
      <section className="system-card">
        <div><span className="pulse" /><b>Monitoring data unavailable</b></div>
        <small>Live authentication, payment and notification status will appear here when connected.</small>
      </section>
      <SectionTitle title="Account operations" action="View users" onAction={() => navigate("Users")} />
      <button className="technical-support" onClick={() => navigate("Users")}>
        <span className="soft-icon"><Icon name="users" /></span>
        <span><b>Manage user accounts</b><small>View account details and status</small></span>
        <Icon name="chevron" />
      </button>
    </div>
  );
}

function SystemHealth() {
  const [status, setStatus] = useState<"UP" | "DOWN" | "UNKNOWN">("UNKNOWN");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const refresh = async () => {
    setLoading(true);
    setStatus("UNKNOWN");
    setError("");
    try {
      const result = await api.systemHealth();
      setStatus(result.status === "UP" ? "UP" : "DOWN");
    } catch (reason) {
      setStatus("DOWN");
      setError(reason instanceof Error ? reason.message : "Backend health could not be checked.");
    } finally {
      setCheckedAt(new Date().toISOString());
      setLoading(false);
    }
  };
  useEffect(() => { void refresh(); }, []);
  return (
    <div className="page">
      <div className="page-heading">
        <span>TECHNICAL OPERATIONS</span>
        <h1>System health</h1>
        <p>Live status reported by the backend.</p>
      </div>
      <section className="system-card">
        <div><span className={`pulse ${status === "DOWN" ? "warning" : status === "UNKNOWN" ? "checking" : ""}`} /><b>{loading && status === "UNKNOWN" ? "Checking backend…" : status === "UP" ? "Backend operational" : status === "DOWN" ? "Backend unavailable" : "Health not checked"}</b></div>
        <small>{checkedAt ? `Last checked ${formatDateTime(checkedAt)}` : "Checking the backend health endpoint."}</small>
      </section>
      <SectionTitle title="Backend API" action={loading ? "Checking…" : "Refresh"} onAction={() => void refresh()} />
      {error && <div className="api-error" role="alert"><span>{error}</span><button onClick={() => void refresh()}>Retry</button></div>}
      <div className="list-card system-health-details">
        <div><span>Service</span><b>Teya Towers API</b></div>
        <div><span>Status</span><Status tone={status === "UP" ? "green" : status === "DOWN" ? "red" : "amber"}>{status}</Status></div>
        <div><span>Last checked</span><b>{checkedAt ? formatDateTime(checkedAt) : "Not checked yet"}</b></div>
      </div>
    </div>
  );
}

function Users({ openPanel }: { openPanel: OpenPanel }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Current");
  const [tenants, setTenants] = useState<AdminTenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [createBusy, setCreateBusy] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createdAccount, setCreatedAccount] = useState<AdminCreatedAccount | null>(null);
  const [resetCredentials, setResetCredentials] = useState<AdminTenantCredentials | null>(null);
  const [resetBusyId, setResetBusyId] = useState<string | null>(null);
  const [newRole, setNewRole] = useState<ApiRole>("TENANT");
  const [newFullName, setNewFullName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const loadTenants = async () => {
    setLoading(true);
    setError("");
    try { setTenants(await api.adminTenants()); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load tenant accounts."); }
    finally { setLoading(false); }
  };
  useEffect(() => { void loadTenants(); }, []);

  const current = tenants.filter((t) => t.status === "ACTIVE" && Boolean(t.houseCode));
  const pendingApproval = tenants.filter((t) => t.status === "INVITED");
  const vacated = tenants.filter((t) => t.status === "ACTIVE" && !t.houseCode && t.hasAssignmentHistory);
  const deleted = tenants.filter((t) => Boolean(t.deletedAt));
  const visibleUsers = tenants.filter((tenant) => {
    const matchesFilter = filter === "All" ||
      (filter === "Pending approval" && pendingApproval.includes(tenant)) ||
      (filter === "Current" && current.includes(tenant)) ||
      (filter === "Vacated" && vacated.includes(tenant)) ||
      (filter === "Deleted" && deleted.includes(tenant));
    const text = `${tenant.fullName} ${tenant.email} ${tenant.phone ?? ""} ${tenant.houseCode ?? ""}`.toLowerCase();
    return matchesFilter && text.includes(query.trim().toLowerCase());
  });
  const markMovedOut = async (tenant: AdminTenant) => {
    setDeleting(true);
    setError("");
    try {
      await api.softDeleteTenant(tenant.id);
      setPendingDelete(null);
      await loadTenants();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not deactivate this tenant.");
    } finally { setDeleting(false); }
  };
  const createAccount = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreateBusy(true);
    setCreateError("");
    try {
      const created = await api.createAccount({
        username: newUsername.trim(),
        fullName: newFullName.trim(),
        email: newEmail.trim(),
        phone: newPhone.trim(),
        role: newRole,
      });
      setCreatedAccount(created);
      if (newRole === "TENANT") {
        setFilter("Pending approval");
        await loadTenants();
      }
    } catch (reason) {
      setCreateError(reason instanceof Error ? reason.message : "Profile could not be created.");
    } finally {
      setCreateBusy(false);
    }
  };
  const resetTenantPassword = async (tenant: AdminTenant) => {
    setResetBusyId(tenant.id);
    setError("");
    setResetCredentials(null);
    try {
      setResetCredentials(await api.resetTenantPassword(tenant.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The temporary password could not be reset.");
    } finally {
      setResetBusyId(null);
    }
  };

  return (
    <div className="page">
      <div className="page-heading action-heading">
        <div>
          <span>ACCOUNT MANAGEMENT</span>
          <h1>Users</h1>
          <p>{pendingApproval.length} awaiting owner approval · {current.length} current tenants</p>
        </div>
        <button onClick={() => { setAddOpen((open) => !open); setCreatedAccount(null); setCreateError(""); }}>
          <Icon name="plus" /> Add user
        </button>
      </div>
      {addOpen && <form className="profile-edit-form account-create-form" onSubmit={(event) => void createAccount(event)}>
        {createdAccount ? <>
          <h2>Profile created</h2>
          <p>{createdAccount.user.fullName} · {createdAccount.user.role}</p>
          <div className="created-credentials"><span>Initial sign-in credentials</span><small>Username</small><code>{createdAccount.user.username}</code><small>Temporary password</small><code>{createdAccount.temporaryPassword}</code><small>Share these securely. The user must change the password after their first successful sign-in{createdAccount.user.role === "TENANT" ? " after owner approval" : ""}.</small></div>
          <div className="profile-edit-actions"><button className="primary compact" type="button" onClick={() => { setAddOpen(false); setCreatedAccount(null); setNewFullName(""); setNewUsername(""); setNewEmail(""); setNewPhone(""); setNewRole("TENANT"); }}>Done</button></div>
        </> : <>
          <h2>Create a profile</h2>
          <label className="panel-field"><span>Profile type</span><select value={newRole} onChange={(event) => setNewRole(event.target.value as ApiRole)}><option value="TENANT">Tenant</option><option value="OWNER">Owner</option><option value="ADMIN">Admin</option></select></label>
          <label className="panel-field"><span>Full name</span><input required maxLength={200} value={newFullName} onChange={(event) => setNewFullName(event.target.value)} placeholder="Enter full name" /></label>
          <label className="panel-field"><span>Username</span><input required maxLength={80} autoCapitalize="none" autoCorrect="off" value={newUsername} onChange={(event) => setNewUsername(event.target.value)} placeholder="Choose a sign-in username" /></label>
          <label className="panel-field"><span>Email address</span><input required type="email" maxLength={320} value={newEmail} onChange={(event) => setNewEmail(event.target.value)} placeholder="name@gmail.com" /></label>
          <label className="panel-field"><span>Phone number</span><input required type="tel" maxLength={32} value={newPhone} onChange={(event) => setNewPhone(event.target.value)} placeholder="Enter phone number" /></label>
          {createError && <div className="api-error" role="alert">{createError}</div>}
          <div className="profile-edit-actions"><button className="secondary" type="button" onClick={() => { setAddOpen(false); setCreateError(""); }}>Cancel</button><button className="primary compact" type="submit" disabled={createBusy}>{createBusy ? "Creating…" : "Create profile"}</button></div>
        </>}
      </form>}
      <label className="search">
        <Icon name="users" size={18} />
        <input
          aria-label="Search users"
          placeholder="Search name, house or email"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <label className="user-filter">
        <span>Show users</span>
        <select value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="Pending approval">Pending approval ({pendingApproval.length})</option>
          <option value="Current">Current ({current.length})</option>
          <option value="Vacated">Vacated ({vacated.length})</option>
          <option value="Deleted">Deleted ({deleted.length})</option>
          <option value="All">All ({tenants.length})</option>
        </select>
      </label>
      {error && <div className="api-error"><span>{error}</span><button onClick={() => void loadTenants()}>Retry</button></div>}
      {resetCredentials && <div className="created-credentials credential-reset-notice" role="status"><span>Temporary password reset for {resetCredentials.tenant.username}</span><code>{resetCredentials.temporaryPassword}</code><small>Share it securely. They must change it the next time they sign in.</small><button className="secondary compact" type="button" onClick={() => setResetCredentials(null)}>Dismiss</button></div>}
      <div className="list-card user-list">
        {loading && <p className="empty-state">Loading tenant accounts…</p>}
        {!loading && visibleUsers.map((tenant, i) => {
          const isVacated = tenant.status === "ACTIVE" && !tenant.houseCode && tenant.hasAssignmentHistory;
          const isRemoved = Boolean(tenant.deletedAt);
          const status = isRemoved ? "Moved out · deactivated" : tenant.houseCode ? `Current · ${tenant.houseCode}` : isVacated ? "Vacated · unassigned" : tenant.status === "INVITED" ? "Awaiting owner approval" : "Unassigned";
          return (
            <div className="user-row" key={tenant.id}>
              <span className={`avatar small a${i % 5}`}>{tenant.fullName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span>
              <button className="user-row-info" onClick={() => openPanel({ title: tenant.fullName, description: "Tenant account details", icon: "user", rows: [["Username", tenant.username], ["Email", tenant.email], ["Mobile", tenant.phone || "Not provided"], ["House", tenant.houseCode || (isVacated ? "Moved out" : "Not assigned")], ["Account status", status]] })}>
                <b>{tenant.fullName}</b>
                <small>Username: {tenant.username}</small>
                <small>{tenant.email}</small>
                <small>{status}</small>
              </button>
              {isVacated && <button className="soft-delete-button" disabled={deleting} onClick={() => setPendingDelete(tenant.id)}>Mark moved out</button>}
              {!isRemoved && tenant.status !== "DISABLED" && <button className="reset-password-button" disabled={resetBusyId === tenant.id} onClick={() => void resetTenantPassword(tenant)}>{resetBusyId === tenant.id ? "Resetting…" : "Reset password"}</button>}
              {pendingDelete === tenant.id && <div className="soft-delete-confirm"><small>This disables login and preserves the tenant’s history.</small><button disabled={deleting} onClick={() => void markMovedOut(tenant)}>{deleting ? "Saving…" : "Confirm"}</button><button disabled={deleting} onClick={() => setPendingDelete(null)}>Cancel</button></div>}
              <Status tone={isRemoved ? "red" : isVacated ? "amber" : tenant.status === "ACTIVE" ? "green" : "blue"}>{tenant.status === "INVITED" ? "Awaiting approval" : isRemoved ? "Moved out" : tenant.status === "DISABLED" ? "Disabled" : "Active"}</Status>
            </div>
          );
        })}
        {!loading && !visibleUsers.length && <p className="empty-state">No tenant accounts match this filter.</p>}
      </div>
      <p className="admin-note">
        <Icon name="shield" size={16} /> Admin access is limited to accounts and technical support.
        Property and rent data remain owner-managed.
      </p>
    </div>
  );
}

function Support() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { api.adminSupportTickets().then(setTickets).catch((reason) => setError(reason instanceof Error ? reason.message : "Tickets could not be loaded.")); }, []);
  return (
    <div className="page">
      <div className="page-heading">
        <span>HELP DESK</span>
        <h1>Support</h1>
        <p>Technical support requests submitted by tenants and owners.</p>
      </div>
      {error && <div className="api-error" role="alert">{error}</div>}
      {!error && tickets.length === 0 && <div className="list-card empty-state">There are no support tickets yet.</div>}
      {tickets.map((ticket) => <article className="ticket-card" key={ticket.id}><div className="ticket-top"><span>{ticket.requesterName} · {ticket.requesterEmail}</span><Status tone={ticket.status === "RESOLVED" ? "green" : "amber"}>{ticket.status}</Status></div><h3>{ticket.subject}</h3><p>{ticket.description}</p><small>{formatDateTime(ticket.createdAt)}</small></article>)}
    </div>
  );
}
function Profile({
  role,
  user,
  startTour,
  openPanel,
  onSaveProfile,
}: {
  role: Role;
  user: ApiUser;
  startTour: () => void;
  openPanel: OpenPanel;
  onSaveProfile: (updates: { fullName: string; email: string; phone: string }) => Promise<ApiUser>;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone ?? "");
  useEffect(() => {
    setFullName(user.fullName);
    setEmail(user.email);
    setPhone(user.phone ?? "");
  }, [user.fullName, user.email, user.phone]);
  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSaveProfile({ fullName: fullName.trim(), email: email.trim(), phone: phone.trim() });
      setEditing(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Profile details could not be saved.");
    } finally {
      setSaving(false);
    }
  };
  const settings: [IconName, string][] = [
    ["user", "Personal information"],
    ["users", "Emergency contact"],
    ["bell", "Notifications"],
    ["shield", "Password, privacy & security"],
    ["support", "Technical support"],
  ];
  const openSetting = (label: string, icon: IconName) => {
    if (label === "Personal information") { setEditing(true); setError(""); return; }
    if (label === "Technical support") {
      openPanel({
        title: label,
        description: "Get help with app access or technical issues.",
        icon,
        fields: [{ label: "Issue", placeholder: "Describe what you need help with", required: true }],
        primaryLabel: "Submit ticket",
        successMessage: "Technical support ticket submitted",
        onPrimary: async (values) => { await api.createSupportTicket(role === "Owner" ? "OWNER" : "TENANT", "Technical support", values.Issue ?? ""); },
      });
      return;
    }
    openPanel({
      title: label,
      description: "Review and update your account preferences.",
      icon,
      fields:
        label === "Notifications"
          ? [{ label: "Preference", options: ["All notifications", "Important only", "Muted"] }]
          : label.startsWith("Emergency")
            ? [{ label: "Emergency contact", placeholder: "+91 98765 43210" }]
            : label.startsWith("Password")
              ? [
                  { label: "Current password", placeholder: "Enter current password" },
                  { label: "New password", placeholder: "At least 6 characters" },
                ]
              : [
                  { label: "Full name", placeholder: user.fullName },
                  { label: "Mobile", placeholder: "+91 98765 43210" },
                ],
      primaryLabel: "Save changes",
      successMessage: "Account settings updated",
    });
  };
  return (
    <div className={`page profile-page${role === "Tenant" ? " tenant-profile-page" : ""}`}>
      <div className="profile-hero">
        <div className="avatar profile">
          {user.fullName
            .trim().split(/\s+/)
            .map((x) => x[0])
            .join("").slice(0, 2).toUpperCase()}
        </div>
        <h1>{user.fullName}</h1>
        <p>{role} · Teya Towers</p>
        <button onClick={() => openSetting("Personal information", "user")}>{editing ? "Editing profile" : "Edit profile"}</button>
      </div>
      {editing && <form className="profile-edit-form" onSubmit={(event) => void saveProfile(event)}>
        <label className="panel-field"><span>Full name</span><input required maxLength={200} value={fullName} onChange={(event) => setFullName(event.target.value)} /></label>
        <label className="panel-field"><span>Email</span><input required type="email" maxLength={320} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="panel-field"><span>Mobile</span><input type="tel" maxLength={32} value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Add a mobile number" /></label>
        {error && <div className="api-error" role="alert">{error}</div>}
        <div className="profile-edit-actions"><button className="secondary" type="button" onClick={() => { setEditing(false); setFullName(user.fullName); setEmail(user.email); setPhone(user.phone ?? ""); setError(""); }}>Cancel</button><button className="primary compact" type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button></div>
      </form>}
      <SectionTitle title="Personal details" />
      <div className="list-card profile-details">
        <div><span>Email</span><b>{user.email}</b></div>
        <div><span>Mobile</span><b>{user.phone || "Not added"}</b></div>
        <div><span>Account status</span><b>{user.accountStatus}</b></div>
      </div>
      <SectionTitle title="Account" />
      <div className="list-card settings">
        {settings.map((x) => (
          <button key={x[1]} onClick={() => openSetting(x[1], x[0])}>
            <span className="soft-icon">
              <Icon name={x[0]} />
            </span>
            <b>{x[1]}</b>
            <Icon name="chevron" size={17} />
          </button>
        ))}
      </div>
      <SectionTitle title="Experience" />
      <div className="list-card settings">
        <button onClick={startTour}>
          <span className="soft-icon">
            <Icon name="spark" />
          </span>
          <b>Replay {role.toLowerCase()} walkthrough</b>
          <Icon name="chevron" size={17} />
        </button>
      </div>
      <p className="version">
        Teya Towers · Version 1.0.0
        <br />
        Securely designed for your building
      </p>
    </div>
  );
}

function BottomSheet({
  type,
  close,
  success,
  rent,
  qrCode,
  onSubmitPayment,
  onSubmitRequest,
}: {
  type: "payment" | "request";
  close: () => void;
  success: (m: string) => void;
  rent?: RentRecord | null;
  qrCode?: QrCode | null;
  onSubmitPayment?: (file: File, paidOn: string) => Promise<void>;
  onSubmitRequest?: (category: string, description: string) => Promise<void>;
}) {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Plumbing");
  const [proof, setProof] = useState<File | null>(null);
  const [paidOn, setPaidOn] = useState(() => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date()));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    if (type === "payment") {
      if (!rent || !proof || !onSubmitPayment) { setError("Choose a rent period and payment screenshot."); return; }
      setLoading(true);
      setError("");
      try {
        await onSubmitPayment(proof, paidOn);
        close();
        success("Payment proof submitted · Status: PENDING");
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Payment proof could not be submitted.");
      } finally {
        setLoading(false);
      }
      return;
    }
    if (description.trim().length < 8) { setError("Please add at least 8 characters."); return; }
    setLoading(true);
    setError("");
    try {
      if (!onSubmitRequest) throw new Error("Maintenance requests are unavailable.");
      await onSubmitRequest(category, description.trim());
      close();
      success("Maintenance request sent to the owner.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Maintenance request could not be submitted.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <section className="sheet">
        <div className="handle" />
        <button className="sheet-close" onClick={close} aria-label="Close"><Icon name="close" /></button>
        {type === "payment" ? <>
          <span className="sheet-icon"><Icon name="wallet" /></span>
          <h2>Submit payment proof</h2>
          <p>{rent?.billingPeriod ?? "Rent period"} · {formatMoney(rent?.balance ?? 0)} due</p>
          {qrCode ? <div className="proof-qr"><img src={qrCode.imageUrl} alt="Owner UPI QR code" /><span><b>Pay the owner</b><small>Scan with any UPI app. Complete payment outside Teya Towers.</small>{qrCode.upiId && <small>UPI ID · {qrCode.upiId}</small>}</span></div> : <div className="api-error"><span>The owner has not added a UPI QR code yet.</span></div>}
          <label className="field-label" htmlFor="payment-paid-on">Payment date</label>
          <input id="payment-paid-on" className="text-field" type="date" value={paidOn} max={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date())} onChange={(event) => setPaidOn(event.target.value)} />
          <label className="photo-button payment-proof-picker"><span className="soft-icon"><Icon name="camera" /></span><span><b>{proof?.name ?? "Upload transaction screenshot"}</b><small>PNG, JPEG or WebP · Up to 10 MB</small></span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setProof(event.target.files?.[0] ?? null)} /></label>
          <div className="pending-note"><Icon name="clock" size={16} /><span>Status starts as PENDING. Owner review usually takes 1-2 days; it is not automatic. Rent changes only after approval.</span></div>
          {error && <span className="field-error">{error}</span>}
          <button className="primary full" onClick={() => void submit()} disabled={loading || !rent || !proof}>{loading ? <span className="spinner" /> : <>Submit for verification <Icon name="arrow" /></>}</button>
        </> : <>
          <span className="sheet-icon"><Icon name="tool" /></span>
          <h2>New request</h2>
          <p>Tell us what needs attention.</p>
          <label className="field-label" htmlFor="category">Category</label>
          <select id="category" value={category} onChange={(event) => setCategory(event.target.value)}><option>Plumbing</option><option>Electrical</option><option>Water supply</option><option>Kitchen</option><option>Other</option></select>
          <label className="field-label" htmlFor="description">Describe the issue</label>
          <textarea id="description" value={description} onChange={(event) => { setDescription(event.target.value); setError(""); }} placeholder="Describe what needs attention" />
          {error && <span className="field-error">{error}</span>}
          <button className="primary full" onClick={() => void submit()} disabled={loading}>{loading ? <span className="spinner" /> : <>Submit request <Icon name="arrow" /></>}</button>
        </>}
      </section>
    </div>
  );
}
function ActionSheet({
  panel,
  close,
  success,
}: {
  panel: Panel;
  close: () => void;
  success: (message: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const submit = async () => {
    const missing = panel.fields?.find((field) => field.required && !fieldValues[field.label]?.trim());
    if (missing) { setError(`Choose ${missing.label.toLowerCase()}.`); return; }
    setLoading(true);
    setError("");
    try {
      if (panel.onPrimary) await panel.onPrimary(fieldValues);
      else await new Promise((resolve) => window.setTimeout(resolve, 650));
      close();
      success(panel.successMessage || "Done");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your request could not be submitted.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div
      className="overlay"
      onMouseDown={(event) => event.target === event.currentTarget && close()}
    >
      <section
        className="sheet action-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={panel.title}
      >
        <div className="handle" />
        <button className="sheet-close" onClick={close} aria-label="Close">
          <Icon name="close" />
        </button>
        <span className="sheet-icon">
          <Icon name={panel.icon || "spark"} />
        </span>
        <h2>{panel.title}</h2>
        <p>{panel.description}</p>
        {panel.rows && (
          <div className="panel-rows">
            {panel.rows.map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                {panel.rowActions?.[panel.rows!.findIndex((row) => row[0] === label)] ? <button className="secondary" onClick={panel.rowActions[panel.rows!.findIndex((row) => row[0] === label)]}><b>{value}</b></button> : <b>{value}</b>}
              </div>
            ))}
          </div>
        )}
        {panel.fields?.map((field) => (
          <label className="panel-field" key={field.label}>
            <span>{field.label}</span>
            {field.options ? (
              <select value={fieldValues[field.label] ?? field.options[0]} onChange={(event) => setFieldValues((values) => ({ ...values, [field.label]: event.target.value }))}>
                {field.options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            ) : (
              <input type={field.type ?? "text"} min={field.min} required={field.required} placeholder={field.placeholder} value={fieldValues[field.label] ?? ""} onChange={(event) => setFieldValues((values) => ({ ...values, [field.label]: event.target.value }))} />
            )}
          </label>
        ))}
        {error && <span className="field-error" role="alert">{error}</span>}
        {panel.primaryLabel && (
          <button className="primary full panel-submit" onClick={submit} disabled={loading}>
            {loading ? (
              <span className="spinner" />
            ) : (
              <>
                {panel.primaryLabel}
                <Icon name="arrow" size={17} />
              </>
            )}
          </button>
        )}
      </section>
    </div>
  );
}

function Tour({
  role,
  setRole,
  close,
}: {
  role: Role;
  setRole: (role: Role) => void;
  close: () => void;
}) {
  const [step, setStep] = useState(0);
  const roleContent: Record<Role, [string, string, IconName, string[]]> = {
    Tenant: [
      "Everything for your home",
      "Pay rent by UPI, submit proof, and follow verification updates alongside maintenance requests.",
      "home",
      ["Rent and charges in INR", "Maintenance with photo updates", "Lease and deposit visibility"],
    ],
    Owner: [
      "Your building at a glance",
      "Track occupancy, collections and requests across all five houses from one clear dashboard.",
      "building",
      ["Unit-level occupancy", "Collections and reports", "Tenant and move-out workflows"],
    ],
    Admin: [
      "Technical clarity, always",
      "Support accounts, resolve app issues and monitor digital services without accessing rent management.",
      "shield",
      ["Account and access support", "Technical ticket queue", "System health monitoring"],
    ],
  };
  const steps: [string, string, IconName][] = [
    [
      "Welcome to Teya Towers",
      "A private, mobile-first home for residents, owners and technical operations.",
      "spark",
    ],
    [roleContent[role][0], roleContent[role][1], roleContent[role][2]],
    [
      "You're ready to begin",
      "Your experience is set up with Indian payments, DD/MM/YYYY dates and support when you need it.",
      "check",
    ],
  ];
  const content = steps[step];
  const isLast = step === steps.length - 1;
  return (
    <div className="tour" role="dialog" aria-modal="true" aria-label="Product onboarding">
      <button className="tour-skip" onClick={close}>
        Skip for now
      </button>
      <div className={`tour-art step-${step}`} aria-hidden="true">
        <div className="orbit one" />
        <div className="orbit two" />
        <span>
          <Icon name={content[2]} size={54} stroke={1.3} />
        </span>
        <i className="spark-one">
          <Icon name="spark" />
        </i>
      </div>
      <div className="tour-copy" aria-live="polite">
        <span className="eyebrow">
          {step === 0
            ? "WELCOME HOME"
            : step === 1
              ? `${role.toUpperCase()} EXPERIENCE`
              : "SETUP COMPLETE"}
        </span>
        <h1>{content[0]}</h1>
        <p>{content[1]}</p>
        {false && step === 0 && (
          <div className="tour-role-picker" aria-label="Choose your experience">
            {(["Tenant", "Owner", "Admin"] as Role[]).map((item) => (
              <button
                key={item}
                className={role === item ? "active" : ""}
                onClick={() => setRole(item)}
                aria-pressed={role === item}
              >
                <Icon
                  name={item === "Tenant" ? "home" : item === "Owner" ? "building" : "shield"}
                  size={16}
                />
                {item}
              </button>
            ))}
          </div>
        )}
        {step === 1 && (
          <div className="tour-feature-list">
            {roleContent[role][3].map((feature) => (
              <span key={feature}>
                <Icon name="check" size={13} />
                {feature}
              </span>
            ))}
          </div>
        )}
        {step === 2 && (
          <div className="tour-ready-note">
            <Icon name="shield" size={17} />
            <span>
              <b>Private by design</b>
              <small>Admin access remains limited to accounts and technical support.</small>
            </span>
          </div>
        )}
        <div className="tour-dots">
          {steps.map((_, index) => (
            <button
              key={index}
              className={step === index ? "active" : ""}
              onClick={() => setStep(index)}
              aria-label={`Go to onboarding step ${index + 1}`}
              aria-current={step === index ? "step" : undefined}
            />
          ))}
        </div>
        <div className="tour-actions">
          {step > 0 && (
            <button className="tour-back" onClick={() => setStep((current) => current - 1)}>
              Back
            </button>
          )}
          <button
            className="primary full"
            onClick={() => (isLast ? close() : setStep((current) => current + 1))}
          >
            {isLast ? "Start exploring" : "Continue"} <Icon name="arrow" />
          </button>
        </div>
      </div>
    </div>
  );
}

function RequiredPasswordChange({ user, onChange }: {
  user: ApiUser;
  onChange: (currentPassword: string, newPassword: string) => Promise<void>;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (newPassword.length < 6) { setError("Use at least 6 characters for your new password."); return; }
    if (newPassword !== confirmPassword) { setError("The new passwords do not match."); return; }
    setBusy(true);
    try { await onChange(currentPassword, newPassword); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Password could not be changed."); }
    finally { setBusy(false); }
  };
  return (
    <main className="app-stage">
      <section className="phone-shell login-shell">
        <div className="brand login-brand"><div className="brand-mark">T</div><div><p>Teya Towers</p></div></div>
        <div className="login-content">
          <h1>Set a new password</h1>
          <p>Your account requires a password change before you continue, {user.fullName}.</p>
          <form onSubmit={(event) => void submit(event)}>
            <label className="panel-field"><span>Temporary password</span><input className="text-field" type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
            <label className="panel-field"><span>New password</span><input className="text-field" type="password" autoComplete="new-password" minLength={6} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
            <label className="panel-field"><span>Confirm new password</span><input className="text-field" type="password" autoComplete="new-password" minLength={6} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>
            {error && <div className="api-error" role="alert">{error}</div>}
            <button className="primary full" type="submit" disabled={busy}>{busy ? "Updating…" : "Update password"}</button>
          </form>
        </div>
      </section>
    </main>
  );
}

function LoginScreen({
  busy,
  error,
  onLogin,
}: {
  busy: boolean;
  error: string;
  onLogin: (username: string, password: string) => Promise<void>;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState("");
  const submit = async (event: { preventDefault: () => void }) => {
    event.preventDefault();
    setLocalError("");
    try { await onLogin(username.trim(), password); }
    catch (reason) { setLocalError(reason instanceof Error ? reason.message : "Sign in failed."); }
  };
  return (
    <main className="app-stage">
      <section className="phone-shell login-shell">
        <div className="brand login-brand"><div className="brand-mark">T</div><div><p>Teya Towers</p></div></div>
        <div className="login-content">
          <span className="eyebrow">WELCOME BACK</span>
          <h1>Sign in to Teya Towers</h1>
          <p>Use the account provided by your property owner.</p>
          <form onSubmit={submit}>
            <label className="field-label" htmlFor="login-username">Username</label>
            <input id="login-username" className="text-field" type="text" autoComplete="username" autoCapitalize="none" autoCorrect="off" required value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Your username" />
            <label className="field-label" htmlFor="login-password">Password</label>
            <div className="password-field">
              <input id="login-password" className="text-field" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" />
              <button className="password-visibility" type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  {showPassword ? <><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.4 9.5 7-.4 1.1-1.2 2.3-2.3 3.4" /><path d="M6.2 6.2C4.3 7.4 3 9.2 2.5 12c1 2.6 4.5 7 9.5 7 1.2 0 2.3-.2 3.3-.7" /></> : <><path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" /><circle cx="12" cy="12" r="2.5" /></>}
                </svg>
              </button>
            </div>
            {(localError || error) && <div className="api-error"><span>{localError || error}</span></div>}
            {!backendUrlIsConfigured() && <div className="api-error"><span>Set VITE_API_BASE_URL in teya-towers/.env to your backend address, then rebuild the app.</span></div>}
            <button className="primary full" type="submit" disabled={busy || !backendUrlIsConfigured()}>{busy ? <span className="spinner" /> : <>Sign in <Icon name="arrow" /></>}</button>
          </form>
          <small className="login-help">If you manage this building, the first owner account uses the bootstrap credentials configured in backend/.env.</small>
        </div>
      </section>
    </main>
  );
}

function appRole(user: ApiUser): Role {
  return user.role === "OWNER" ? "Owner" : user.role === "ADMIN" ? "Admin" : "Tenant";
}

const onboardingKeyFor = (userId: string) => `teya-onboarding-v3:${userId}`;

function shouldShowOnboarding(userId: string) {
  const key = onboardingKeyFor(userId);
  const legacyCompletion = localStorage.getItem("teya-onboarding-v3");
  if (legacyCompletion === "complete" && localStorage.getItem(key) !== "complete") {
    localStorage.setItem(key, "complete");
    localStorage.removeItem("teya-onboarding-v3");
  }
  return localStorage.getItem(key) !== "complete";
}

export default function App() {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [active, setActive] = useState("Home");
  const [sheet, setSheet] = useState<"payment" | "request" | null>(null);
  const [rentForPayment, setRentForPayment] = useState<RentRecord | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [toast, setToast] = useState("");
  const [tour, setTour] = useState(false);
  const [tenantPayments, setTenantPayments] = useState<TenantPaymentsData | null>(null);
  const [tenantPaymentsLoading, setTenantPaymentsLoading] = useState(false);
  const [tenantPaymentsError, setTenantPaymentsError] = useState("");
  const [ownerSubmissions, setOwnerSubmissions] = useState<PaymentSubmission[]>([]);
  const [ownerQr, setOwnerQr] = useState<QrCode | null>(null);
  const [ownerPaymentsLoading, setOwnerPaymentsLoading] = useState(false);
  const [ownerPaymentsError, setOwnerPaymentsError] = useState("");
  const [maintenanceRequests, setMaintenanceRequests] = useState<SupportTicket[]>([]);
  const [maintenanceLoading, setMaintenanceLoading] = useState(false);
  const [maintenanceError, setMaintenanceError] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const role = user ? appRole(user) : "Tenant";

  const refreshTenantPayments = async (showLoading = true) => {
    if (showLoading) setTenantPaymentsLoading(true);
    setTenantPaymentsError("");
    try { setTenantPayments(await api.tenantPayments()); }
    catch (reason) { setTenantPaymentsError(reason instanceof Error ? reason.message : "Payment details could not be loaded."); }
    finally { if (showLoading) setTenantPaymentsLoading(false); }
  };
  const refreshOwnerPayments = async (showLoading = true) => {
    if (showLoading) setOwnerPaymentsLoading(true);
    setOwnerPaymentsError("");
    const [submissionsResult, qrResult] = await Promise.allSettled([api.ownerPayments("ALL"), api.ownerQr()]);
    if (submissionsResult.status === "fulfilled") setOwnerSubmissions(submissionsResult.value);
    else setOwnerPaymentsError(submissionsResult.reason instanceof Error ? submissionsResult.reason.message : "Payment submissions could not be loaded.");
    setOwnerQr(qrResult.status === "fulfilled" ? qrResult.value : null);
    if (showLoading) setOwnerPaymentsLoading(false);
  };
  const refreshMaintenanceRequests = async (showLoading = true) => {
    if (!user || (user.role !== "TENANT" && user.role !== "OWNER")) return;
    if (showLoading) setMaintenanceLoading(true);
    setMaintenanceError("");
    try {
      setMaintenanceRequests(user.role === "OWNER" ? await api.ownerMaintenanceRequests() : await api.tenantMaintenanceRequests());
    } catch (reason) {
      setMaintenanceError(reason instanceof Error ? reason.message : "Maintenance requests could not be loaded.");
    } finally {
      if (showLoading) setMaintenanceLoading(false);
    }
  };
  const showNotifications = async () => {
    try {
      const result = await api.notifications();
      setUnreadCount(result.unreadCount);
      const rows: [string, string][] = result.items.slice(0, 8).map((item) => [item.title, `${formatDateTime(item.createdAt)} · ${item.body}`]);
      setPanel({
        title: "Notifications",
        description: result.unreadCount ? `${result.unreadCount} unread update${result.unreadCount === 1 ? "" : "s"}` : "No unread notifications.",
        icon: "bell",
        rows: rows.length ? rows : [["You're all caught up", "No notifications yet."]],
        rowActions: result.items.slice(0, 8).map((item) => () => {
          void api.markNotificationRead(item.id).catch(() => undefined);
          if (item.resourceType === "TENANT" && role === "Owner") navigate("Property");
          else if ((item.resourceType === "PAYMENT" || item.resourceType === "PAYMENT_SUBMISSION") && role === "Owner") navigate("Payments");
          else if (item.resourceType === "MOVE_OUT_REQUEST" && role === "Owner") navigate("Property");
          else if (item.resourceType === "SUPPORT_TICKET" && role === "Owner") navigate("Requests");
          else if (item.resourceType === "PAYMENT_SUBMISSION" && role === "Tenant") navigate("Payments");
          else if (item.resourceType === "RENT_RECORD" && role === "Tenant") navigate("Payments");
          else if (item.resourceType === "SUPPORT_TICKET" && role === "Admin") navigate("Support");
          else if (item.resourceType === "SUPPORT_TICKET" && role === "Tenant") navigate("Requests");
          setPanel(null);
        }),
        primaryLabel: result.unreadCount ? "Mark all as read" : "Done",
        successMessage: "Notifications cleared",
        onPrimary: result.unreadCount ? () => {
          void api.markNotificationsRead().then(() => setUnreadCount(0)).catch((reason) => {
            setToast(reason instanceof Error ? reason.message : "Notifications could not be marked read.");
          });
        } : undefined,
      });
    } catch (reason) {
      setToast(reason instanceof Error ? reason.message : "Notifications could not be loaded.");
    }
  };

  useEffect(() => {
    let mounted = true;
    restoreLogin()
      .then((restored) => { if (mounted) { setUser(restored); if (restored) { setActive(roleTabs[appRole(restored)][0].label); setTour(shouldShowOnboarding(restored.id)); } } })
      .catch((reason) => { if (mounted) setAuthError(reason instanceof Error ? reason.message : "Please sign in again."); })
      .finally(() => { if (mounted) setCheckingSession(false); });
    const expired = () => { setUser(null); setAuthError("Your session expired. Please sign in again."); };
    window.addEventListener("teya-auth-expired", expired);
    return () => { mounted = false; window.removeEventListener("teya-auth-expired", expired); };
  }, []);

  useEffect(() => {
    if (!user) return;
    if (user.role === "TENANT") void refreshTenantPayments();
    if (user.role === "OWNER") void refreshOwnerPayments();
  }, [user?.id]);

  useEffect(() => {
    if (!user) return;
    let mounted = true;
    const refreshCount = async () => {
      try {
        const result = await api.notifications();
        if (mounted) setUnreadCount(result.unreadCount);
      } catch { /* The notification list remains available when the API reconnects. */ }
    };
    void refreshCount();
    const timer = window.setInterval(() => void refreshCount(), 30000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, [user?.id]);

  useEffect(() => {
    if (!user || active !== "Payments") return;
    if (user.role === "OWNER") void refreshOwnerPayments(false);
    else if (user.role === "TENANT") void refreshTenantPayments(false);
    const timer = window.setInterval(() => {
      if (user.role === "OWNER") void refreshOwnerPayments(false);
      else if (user.role === "TENANT") void refreshTenantPayments(false);
    }, 45000);
    return () => window.clearInterval(timer);
  }, [user?.id, active]);

  useEffect(() => {
    if (!user || active !== "Requests" || (user.role !== "TENANT" && user.role !== "OWNER")) return;
    void refreshMaintenanceRequests();
    const timer = window.setInterval(() => void refreshMaintenanceRequests(false), 30000);
    return () => window.clearInterval(timer);
  }, [user?.id, active]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const navigate = (next: string) => {
    if (next === active) return;
    setActive(next);
  };
  const handleLogin = async (username: string, password: string) => {
    setAuthBusy(true);
    setAuthError("");
    try {
      const signedIn = await login(username, password);
      setUser(signedIn);
      setActive(roleTabs[appRole(signedIn)][0].label);
      setTour(shouldShowOnboarding(signedIn.id));
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Sign in failed.";
      setAuthError(message);
      throw reason;
    } finally { setAuthBusy(false); }
  };
  const saveProfile = async (updates: { fullName: string; email: string; phone: string }) => {
    const updated = await api.updateProfile(updates);
    setUser(updated);
    setToast("Profile updated");
    return updated;
  };
  const updateRequiredPassword = async (currentPassword: string, newPassword: string) => {
    await api.changePassword(currentPassword, newPassword);
    await logout();
    setUser(null);
    setTour(false);
    setAuthError("Password updated. Sign in with your new password.");
  };
  const handleLogout = async () => {
    try { await logout(); }
    catch { /* The local session is cleared even if the network is unavailable. */ }
    setUser(null);
    setTenantPayments(null);
    setOwnerSubmissions([]);
    setOwnerQr(null);
    setUnreadCount(0);
    setActive("Home");
  };
  const openPayment = (rent: RentRecord) => { setRentForPayment(rent); setSheet("payment"); };
  const submitPayment = async (file: File, paidOn: string) => {
    if (!rentForPayment) throw new Error("Select a rent period before submitting proof.");
    const form = new FormData();
    form.append("rentRecordId", rentForPayment.id);
    form.append("amount", rentForPayment.balance.toFixed(2));
    form.append("paidOn", paidOn);
    form.append("proof", file, file.name);
    await api.submitTenantProof(form);
    await refreshTenantPayments();
  };
  const submitMaintenanceRequest = async (category: string, description: string) => {
    await api.createMaintenanceRequest(category, description);
    await refreshMaintenanceRequests(false);
  };
  const updateMaintenanceStatus = async (request: SupportTicket, status: "IN_PROGRESS" | "RESOLVED") => {
    try {
      await api.updateMaintenanceRequest(request.id, status);
      await refreshMaintenanceRequests(false);
      setToast("Maintenance request updated; tenant notified.");
    } catch (reason) {
      setMaintenanceError(reason instanceof Error ? reason.message : "Maintenance request could not be updated.");
    }
  };
  const uploadOwnerQr = async (file: File, upiId: string) => {
    const form = new FormData();
    form.append("image", file, file.name);
    if (upiId) form.append("upiId", upiId);
    const updated = await api.replaceOwnerQr(form);
    setOwnerQr(updated);
    setToast("UPI QR code updated");
  };
  const reviewPayment = async (id: string, decision: "VERIFIED" | "REJECTED", remarks: string) => {
    await api.reviewPayment(id, decision, remarks);
    await refreshOwnerPayments();
    setToast(decision === "VERIFIED" ? "Payment verified" : "Payment submission rejected");
  };
  const closeTour = () => { if (user) localStorage.setItem(onboardingKeyFor(user.id), "complete"); setTour(false); };

  if (checkingSession) return <main className="app-stage"><section className="phone-shell login-shell"><div className="login-loading"><span className="spinner" /></div></section></main>;
  if (!user) return <LoginScreen busy={authBusy} error={authError} onLogin={handleLogin} />;
  if (user.passwordChangeRequired) return <RequiredPasswordChange user={user} onChange={updateRequiredPassword} />;

  const renderPage = () => {
    if (active === "Profile") return <Profile role={role} user={user} startTour={() => setTour(true)} openPanel={setPanel} onSaveProfile={saveProfile} />;
    if (role === "Tenant") {
      if (active === "Payments") return <Payments data={tenantPayments} loading={tenantPaymentsLoading} error={tenantPaymentsError} onRefresh={() => void refreshTenantPayments()} openPay={openPayment} />;
      if (active === "Requests") return <Maintenance openRequest={() => setSheet("request")} openPanel={setPanel} requests={maintenanceRequests} loading={maintenanceLoading} error={maintenanceError} onRefresh={() => void refreshMaintenanceRequests()} />;
      return <TenantHome navigate={navigate} pay={() => navigate("Payments")} openPanel={setPanel} payments={tenantPayments} user={user} />;
    }
    if (role === "Owner") {
      if (active === "Payments") return <OwnerPayments submissions={ownerSubmissions} qrCode={ownerQr} loading={ownerPaymentsLoading} error={ownerPaymentsError} onRefresh={() => void refreshOwnerPayments()} onQrUpload={uploadOwnerQr} onReview={reviewPayment} onHistory={api.verificationHistory} />;
      if (active === "Property") return <Houses />;
      if (active === "Requests") return <OwnerMaintenance requests={maintenanceRequests} loading={maintenanceLoading} error={maintenanceError} onRefresh={() => void refreshMaintenanceRequests()} onStatusChange={(request, status) => void updateMaintenanceStatus(request, status)} />;
      return <OwnerOverview navigate={navigate} openPanel={setPanel} user={user} submissions={ownerSubmissions} loading={ownerPaymentsLoading} />;
    }
    if (active === "Users") return <Users openPanel={setPanel} />;
    if (active === "Support") return <Support />;
    if (active === "System Health") return <SystemHealth />;
    return <AdminDashboard navigate={navigate} user={user} />;
  };

  return (
    <main className="app-stage">
      <section className="phone-shell">
        <Header role={role} unreadCount={unreadCount} onLogout={() => void handleLogout()} onNotifications={() => void showNotifications()} />
        <div className="screen" key={`${role}-${active}`}>
          {renderPage()}
        </div>
        <BottomNav role={role} active={active} setActive={navigate} />
        {sheet === "payment" && <BottomSheet type="payment" rent={rentForPayment} qrCode={tenantPayments?.qrCode} onSubmitPayment={submitPayment} close={() => setSheet(null)} success={setToast} />}
        {sheet === "request" && <BottomSheet type="request" close={() => setSheet(null)} success={setToast} onSubmitRequest={submitMaintenanceRequest} />}
        {panel && <ActionSheet panel={panel} close={() => setPanel(null)} success={setToast} />}
        {toast && <div className="toast"><span><Icon name="check" size={17} /></span>{toast}</div>}
        {tour && <Tour role={role} setRole={() => undefined} close={closeTour} />}
      </section>
    </main>
  );
}
