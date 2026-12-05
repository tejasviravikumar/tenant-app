import { useEffect, useState, type ReactNode } from "react";

type Role = "Tenant" | "Owner" | "Admin";
type Panel = {
  title: string;
  description: string;
  icon?: IconName;
  rows?: [string, string][];
  fields?: { label: string; placeholder?: string; options?: string[] }[];
  primaryLabel?: string;
  successMessage?: string;
  onPrimary?: () => void;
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
  | "spark";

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
    { label: "Reports", icon: "activity" },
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

function Header({
  role,
  setRole,
  openPanel,
}: {
  role: Role;
  setRole: (r: Role) => void;
  openPanel: OpenPanel;
}) {
  const [open, setOpen] = useState(false);
  return (
    <header className="header">
      <div className="brand">
        <div className="brand-mark">T</div>
        <div>
          <p>Teya Towers</p>
          <span>Living, elevated</span>
        </div>
      </div>
      <div className="header-actions">
        <button className="role-button" onClick={() => setOpen(!open)} aria-expanded={open}>
          {role}
          <span>⌄</span>
        </button>
        <button
          className="icon-button"
          aria-label="Notifications"
          onClick={() =>
            openPanel({
              title: "Notifications",
              description: "Your latest building and account updates.",
              icon: "bell",
              rows: [
                ["Water tank cleaning", "29/06/2025 · 11:00 AM–1:00 PM"],
                ["Payment received", "May rent · Receipt #TY-2419"],
                ["Request update", "Kitchen tap visit scheduled today"],
              ],
              primaryLabel: "Mark all as read",
              successMessage: "Notifications marked as read",
            })
          }
        >
          <Icon name="bell" size={19} />
          <i />
        </button>
      </div>
      {open && (
        <div className="role-menu card-enter">
          <p>Switch experience</p>
          {(["Tenant", "Owner", "Admin"] as Role[]).map((item) => (
            <button
              key={item}
              className={item === role ? "selected" : ""}
              onClick={() => {
                setRole(item);
                setOpen(false);
              }}
            >
              <span className="role-icon">
                <Icon
                  name={item === "Tenant" ? "home" : item === "Owner" ? "building" : "shield"}
                  size={17}
                />
              </span>
              <span>
                {item}
                <small>
                  {item === "Admin"
                    ? "Technical operations"
                    : item === "Owner"
                      ? "Property management"
                      : "Resident portal"}
                </small>
              </span>
              {item === role && <Icon name="check" size={16} />}
            </button>
          ))}
        </div>
      )}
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
}: {
  navigate: (v: string) => void;
  pay: () => void;
  openPanel: OpenPanel;
}) {
  return (
    <div className="page">
      <div className="greeting card-enter">
        <div>
          <span>MONDAY, 24 JUNE</span>
          <h1>Good morning, Aanya</h1>
          <p>Everything at FF2 looks good today.</p>
        </div>
        <div className="avatar">AR</div>
      </div>
      <section className="balance-card card-enter delay-1">
        <div className="balance-top">
          <span>
            <Icon name="calendar" size={16} /> June rent
          </span>
          <Status tone="amber">Due in 6 days</Status>
        </div>
        <p className="eyebrow">AMOUNT DUE</p>
        <h2>₹24,500</h2>
        <p className="subtle">Rent ₹22,000 · Water ₹1,000 · Maintenance ₹1,500</p>
        <button className="primary light" onClick={pay}>
          Pay securely <Icon name="arrow" size={18} />
        </button>
        <small>
          <Icon name="shield" size={13} /> Simulated payment · No real charge
        </small>
      </section>
      <div className="quick-grid card-enter delay-2">
        <button onClick={() => navigate("Payments")}>
          <span>
            <Icon name="download" />
          </span>
          <b>Receipts</b>
          <small>12 available</small>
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
          <small>FF2 · 2 BHK</small>
        </button>
      </div>
      <SectionTitle
        title="Your home"
        action="View details"
        onAction={() =>
          openPanel({
            title: "FF2 home details",
            description: "First Floor · House 2",
            icon: "building",
            rows: [
              ["Configuration", "2 BHK · 1,180 sq ft"],
              ["Lease period", "01/04/2024–31/03/2025"],
              ["Security deposit", "₹66,000"],
              ["Owner", "Vikram Mehta · +91 98765 43211"],
            ],
          })
        }
      />
      <article className="home-card card-enter delay-3">
        <div className="floor-visual">
          <span>FF2</span>
          <div className="window-row">
            <i />
            <i />
            <i />
          </div>
        </div>
        <div>
          <Status tone="green">Lease active</Status>
          <h3>First Floor · House 2</h3>
          <p>1,180 sq ft · 2 bedrooms · Balcony</p>
          <div className="mini-row">
            <span>
              Deposit <b>₹66,000</b>
            </span>
            <span>
              Lease ends <b>31 Mar ’25</b>
            </span>
          </div>
        </div>
      </article>
      <SectionTitle title="Updates" action="View all" onAction={() => navigate("Payments")} />
      <button
        className="update-row"
        onClick={() =>
          openPanel({
            title: "Payment received",
            description: "May rent was received successfully.",
            icon: "check",
            rows: [
              ["Amount", "₹22,000"],
              ["Paid on", "02/06/2025"],
              ["Method", "Google Pay"],
              ["Receipt", "#TY-2419"],
            ],
          })
        }
      >
        <span className="soft-icon">
          <Icon name="check" />
        </span>
        <span>
          <b>Payment received</b>
          <small>May rent · Receipt #TY-2419</small>
        </span>
        <time>02/06</time>
      </button>
      <SectionTitle title="Announcements" />
      <article className="announcement">
        <span>
          <Icon name="bell" size={17} />
        </span>
        <div>
          <b>Water tank cleaning</b>
          <p>Supply will pause from 11:00 AM–1:00 PM on 29/06/2025.</p>
        </div>
      </article>
    </div>
  );
}

function Payments({ openPay, openPanel }: { openPay: () => void; openPanel: OpenPanel }) {
  const [tab, setTab] = useState("History");
  const payments = [
    ["June rent & charges", "Due 30/06/2025", "₹24,500", "Due"],
    ["May rent", "Paid 02/06/2025 · GPay", "₹22,000", "Paid"],
    ["April rent", "Paid 01/05/2025 · Card", "₹22,000", "Paid"],
    ["Plumbing charge", "Paid 18/04/2025 · UPI", "₹850", "Paid"],
  ];
  return (
    <div className="page">
      <div className="page-heading">
        <span>MY FINANCES</span>
        <h1>Payments</h1>
        <p>Rent, charges and receipts in one place.</p>
      </div>
      <section className="amount-card">
        <div>
          <p>Total due</p>
          <h2>₹24,500</h2>
          <small>Due 30/06/2025</small>
        </div>
        <button className="primary compact" onClick={openPay}>
          Pay now
        </button>
      </section>
      <div className="rent-breakdown">
        <span>
          Base rent <b>₹22,000</b>
        </span>
        <span>
          Maintenance <b>₹1,500</b>
        </span>
        <span>
          Water <b>₹1,000</b>
        </span>
      </div>
      <div className="segmented">
        {["History", "Charges", "Deposit"].map((item) => (
          <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>
            {item}
          </button>
        ))}
      </div>
      <SectionTitle
        title={
          tab === "History"
            ? "Payment history"
            : tab === "Charges"
              ? "Charge breakdown"
              : "Deposit details"
        }
        action="Filter"
        onAction={() =>
          openPanel({
            title: "Filter payments",
            description: "Choose which transactions to show.",
            icon: "wallet",
            fields: [
              { label: "Status", options: ["All payments", "Paid", "Due"] },
              {
                label: "Period",
                options: ["Last 3 months", "Last 6 months", "This financial year"],
              },
            ],
            primaryLabel: "Apply filter",
            successMessage: "Payment filter applied",
          })
        }
      />
      {tab === "History" && (
        <div className="list-card">
          {payments.map((p, i) => (
            <button
              className="payment-row"
              key={p[0]}
              onClick={() =>
                i === 0
                  ? openPay()
                  : openPanel({
                      title: `${p[0]} receipt`,
                      description: "Payment completed successfully.",
                      icon: "check",
                      rows: [
                        ["Amount", p[2]],
                        ["Payment details", p[1]],
                        ["Receipt number", `#TY-${2419 - i}`],
                      ],
                    })
              }
            >
              <span className={`transaction-icon ${i ? "done" : ""}`}>
                <Icon name={i ? "check" : "clock"} size={18} />
              </span>
              <span>
                <b>{p[0]}</b>
                <small>{p[1]}</small>
              </span>
              <span className="payment-amount">
                <b>{p[2]}</b>
                <small className={i ? "paid" : "due"}>
                  {p[3]} {i > 0 && "· Receipt"}
                </small>
              </span>
            </button>
          ))}
        </div>
      )}
      {tab === "Charges" && (
        <div className="list-card detail-list">
          {[
            ["Base rent", "₹22,000"],
            ["Maintenance", "₹1,500"],
            ["Water", "₹1,000"],
          ].map((row) => (
            <div key={row[0]}>
              <span>{row[0]}</span>
              <b>{row[1]}</b>
            </div>
          ))}
        </div>
      )}
      {(tab === "Deposit" || tab === "History") && (
        <button
          className="deposit-card"
          onClick={() =>
            openPanel({
              title: "Security deposit",
              description: "Your deposit is held by the house owner.",
              icon: "shield",
              rows: [
                ["Amount", "₹66,000"],
                ["Paid on", "01/04/2024"],
                ["Refund status", "Available after approved move-out"],
              ],
            })
          }
        >
          <span className="soft-icon">
            <Icon name="shield" />
          </span>
          <div>
            <p>Security deposit</p>
            <h3>₹66,000</h3>
            <small>Protected · Refund tracking available after move-out approval</small>
          </div>
          <Icon name="chevron" />
        </button>
      )}
    </div>
  );
}

function Maintenance({
  openRequest,
  openPanel,
}: {
  openRequest: () => void;
  openPanel: OpenPanel;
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
          <small>Add details and photos</small>
        </div>
        <Icon name="arrow" />
      </button>
      <SectionTitle title="Active requests" />
      <article className="ticket-card">
        <div className="ticket-top">
          <span className="soft-icon">
            <Icon name="tool" />
          </span>
          <Status tone="blue">In progress</Status>
        </div>
        <h3>Kitchen tap leaking</h3>
        <p>Request #MT-1042 · Raised 21/06/2025</p>
        <div className="progress-line">
          <i />
          <i />
          <i />
          <i className="muted" />
        </div>
        <div className="ticket-meta">
          <span>
            Assigned to<b>Ravi Plumbing</b>
          </span>
          <span>
            Expected<b>Today, 4–6 PM</b>
          </span>
        </div>
        <button
          className="secondary"
          onClick={() =>
            openPanel({
              title: "Kitchen tap leaking",
              description: "Request #MT-1042 · In progress",
              icon: "tool",
              rows: [
                ["Raised", "21/06/2025"],
                ["Assigned to", "Ravi Plumbing"],
                ["Visit", "Today, 4:00–6:00 PM"],
                ["Latest update", "Technician confirmed"],
              ],
            })
          }
        >
          View updates
        </button>
      </article>
      <SectionTitle title="Other requests" />
      <div className="list-card">
        <button
          className="simple-row"
          onClick={() =>
            openPanel({
              title: "Bedroom AC servicing",
              description: "This request was resolved on 12/05/2025.",
              icon: "check",
              rows: [
                ["Request", "#MT-0998"],
                ["Service partner", "Cool Air Services"],
                ["Resolution", "Filter cleaned and gas checked"],
              ],
            })
          }
        >
          <span className="soft-icon green-bg">
            <Icon name="check" />
          </span>
          <span>
            <b>Bedroom AC servicing</b>
            <small>Resolved · 12 May</small>
          </span>
          <Icon name="chevron" />
        </button>
      </div>
      <SectionTitle title="Moving out?" />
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
                  { label: "Preferred move-out date", placeholder: "DD/MM/YYYY" },
                  { label: "Notes", placeholder: "Anything your owner should know" },
                ],
                primaryLabel: "Send for approval",
                successMessage: "Move-out request sent to the owner",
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
            description: "For app, login, payment and receipt issues only.",
            icon: "support",
            fields: [
              {
                label: "Issue type",
                options: ["App issue", "Login or OTP", "Payment issue", "Receipt issue"],
              },
              { label: "What happened?", placeholder: "Describe the technical issue" },
            ],
            primaryLabel: "Submit ticket",
            successMessage: "Technical support ticket submitted",
          })
        }
      >
        <span className="soft-icon">
          <Icon name="support" />
        </span>
        <span>
          <b>Contact technical support</b>
          <small>Login, payment, receipt or app bugs</small>
        </span>
        <Icon name="chevron" />
      </button>
    </div>
  );
}

function OwnerOverview({
  navigate,
  openPanel,
}: {
  navigate: (v: string) => void;
  openPanel: OpenPanel;
}) {
  return (
    <div className="page">
      <div className="greeting">
        <div>
          <span>PORTFOLIO OVERVIEW</span>
          <h1>Good morning, Vikram</h1>
          <p>Teya Towers is 80% occupied.</p>
        </div>
        <div className="avatar">VM</div>
      </div>
      <section className="owner-hero">
        <div className="owner-hero-top">
          <span>June collection</span>
          <Status tone="green">On track</Status>
        </div>
        <h2>
          ₹88,000 <small>/ ₹1,10,000</small>
        </h2>
        <div className="meter">
          <i />
        </div>
        <div className="hero-stats">
          <span>
            <b>4</b>Paid
          </span>
          <span>
            <b>1</b>Pending
          </span>
          <span>
            <b>₹3.3L</b>Deposits
          </span>
        </div>
      </section>
      <div className="quick-grid owner-actions">
        <button onClick={() => navigate("Property")}>
          <span>
            <Icon name="users" />
          </span>
          <b>Assign tenant</b>
          <small>1 house vacant</small>
        </button>
        <button
          onClick={() =>
            openPanel({
              title: "Add a charge",
              description: "Create a one-time charge for a house.",
              icon: "plus",
              fields: [
                { label: "House", options: ["GF1", "GF2", "FF1", "FF2", "SF2"] },
                { label: "Amount", placeholder: "₹0" },
                { label: "Reason", placeholder: "e.g. Plumbing repair" },
              ],
              primaryLabel: "Add charge",
              successMessage: "Charge added successfully",
            })
          }
        >
          <span>
            <Icon name="plus" />
          </span>
          <b>Add charge</b>
          <small>To any house</small>
        </button>
        <button
          onClick={() =>
            openPanel({
              title: "Record a payment",
              description: "Record rent received outside the app.",
              icon: "wallet",
              fields: [
                { label: "House", options: ["GF1", "GF2", "FF1", "FF2"] },
                { label: "Amount", placeholder: "₹0" },
                { label: "Method", options: ["Bank transfer", "Cash", "Cheque", "UPI"] },
              ],
              primaryLabel: "Record payment",
              successMessage: "Payment recorded and receipt created",
            })
          }
        >
          <span>
            <Icon name="wallet" />
          </span>
          <b>Record payment</b>
          <small>Cash or bank</small>
        </button>
      </div>
      <SectionTitle title="Houses" action="Manage" onAction={() => navigate("Property")} />
      <div className="house-summary">
        {[
          ["GF1", "Maya Rao", "Paid", "green"],
          ["GF2", "Arjun Shah", "Due soon", "amber"],
          ["FF1", "Neha Iyer", "Paid", "green"],
          ["FF2", "Aanya Rao", "Paid", "green"],
          ["SF2", "Vacant", "Available", "blue"],
        ].map((h) => (
          <button
            key={h[0]}
            onClick={() =>
              openPanel({
                title: `${h[0]} · ${h[1]}`,
                description: "House and occupancy summary.",
                icon: "building",
                rows: [
                  ["Rent", h[0] === "SF2" ? "₹26,000 monthly" : "₹22,000 monthly"],
                  ["Status", h[2]],
                  ["Deposit", h[0] === "SF2" ? "Not collected" : "₹66,000"],
                ],
              })
            }
          >
            <span className="house-code">{h[0]}</span>
            <span>
              <b>{h[1]}</b>
              <small>₹22,000 monthly</small>
            </span>
            <Status tone={h[3] as "green" | "amber" | "blue"}>{h[2]}</Status>
          </button>
        ))}
      </div>
      <SectionTitle title="Needs attention" />
      <article className="attention-card">
        <span className="soft-icon amber-bg">
          <Icon name="clock" />
        </span>
        <div>
          <h3>Move-out approval</h3>
          <p>GF1 · Maya Rao · Requested 23 Jun</p>
        </div>
        <button
          onClick={() =>
            openPanel({
              title: "Review move-out request",
              description: "Maya Rao requested to move out of GF1.",
              icon: "clock",
              rows: [
                ["Requested date", "31/07/2025"],
                ["Inspection", "Not scheduled"],
                ["Deposit held", "₹66,000"],
              ],
              fields: [{ label: "Decision note", placeholder: "Optional note for the tenant" }],
              primaryLabel: "Approve request",
              successMessage: "Move-out request approved",
            })
          }
        >
          Review
        </button>
      </article>
    </div>
  );
}

function Houses({ openPanel }: { openPanel: OpenPanel }) {
  const [selected, setSelected] = useState("All");
  return (
    <div className="page">
      <div className="page-heading">
        <span>TEYA TOWERS</span>
        <h1>Property</h1>
        <p>Floor plans, occupancy and agreement details.</p>
      </div>
      <div className="occupancy-strip">
        <div>
          <b>4/5</b>
          <span>Occupied</span>
        </div>
        <div>
          <b>₹1.1L</b>
          <span>Monthly rent</span>
        </div>
        <div>
          <b>₹22K</b>
          <span>Outstanding</span>
        </div>
      </div>
      <div className="filter-row">
        {["All", "Occupied", "Vacant"].map((x) => (
          <button className={x === selected ? "active" : ""} onClick={() => setSelected(x)} key={x}>
            {x}
          </button>
        ))}
      </div>
      <div className="house-grid">
        {[
          ["GF1", "Ground · 1,050 sq ft · 2 BHK", "Maya Rao", "Move-out requested"],
          ["GF2", "Ground · 980 sq ft · 2 BHK", "Arjun Shah", "Rent due in 6 days"],
          ["FF1", "First · 1,120 sq ft · 2 BHK", "Neha Iyer", "Rent paid"],
          ["FF2", "First · 1,180 sq ft · 2 BHK", "Aanya Rao", "Rent paid"],
          ["SF2", "Second · 1,240 sq ft · 3 BHK", "Vacant", "Ready to assign"],
        ]
          .filter(
            (h) =>
              selected === "All" || (selected === "Vacant" ? h[2] === "Vacant" : h[2] !== "Vacant"),
          )
          .map((h, i) => (
            <button
              className="house-tile"
              key={h[0]}
              onClick={() =>
                openPanel({
                  title: `${h[0]} house details`,
                  description: h[1],
                  icon: "building",
                  rows: [
                    ["Occupant", h[2]],
                    ["Current status", h[3]],
                    ["Monthly rent", i === 4 ? "₹26,000" : "₹22,000"],
                    ["Furnishing", i === 4 ? "Semi-furnished" : "Furnished"],
                  ],
                  primaryLabel: i === 4 ? "Assign tenant" : undefined,
                  fields:
                    i === 4
                      ? [
                          { label: "Tenant", placeholder: "Search or enter tenant name" },
                          { label: "Lease start", placeholder: "DD/MM/YYYY" },
                        ]
                      : undefined,
                  successMessage: i === 4 ? "Tenant assignment created" : undefined,
                })
              }
            >
              <div className="house-tile-head">
                <span>{h[0]}</span>
                <Icon name="chevron" size={17} />
              </div>
              <small>{h[1]}</small>
              <h3>{h[2]}</h3>
              <Status tone={i === 0 ? "amber" : i === 4 ? "blue" : "green"}>{h[3]}</Status>
              <div className="rent-line">
                <span>{i === 4 ? "Semi-furnished" : "Furnished · Deposit ₹66K"}</span>
                <b>{i === 4 ? "₹26,000" : "₹22,000"}</b>
              </div>
            </button>
          ))}
      </div>
    </div>
  );
}

function OwnerReports({
  openPanel,
  download,
}: {
  openPanel: OpenPanel;
  download: (name: string, content: string) => void;
}) {
  const [tab, setTab] = useState("Monthly");
  return (
    <div className="page">
      <div className="page-heading">
        <span>FINANCIAL REPORTING</span>
        <h1>Reports</h1>
        <p>Collection and expense summaries for June 2025.</p>
      </div>
      <section className="report-hero">
        <span>NET COLLECTION</span>
        <h2>₹82,350</h2>
        <p>₹88,000 collected minus ₹5,650 expenses</p>
        <div className="meter">
          <i style={{ width: "80%" }} />
        </div>
        <small>80% of ₹1,10,000 expected rent</small>
      </section>
      <div className="segmented">
        {["Monthly", "Payments", "Expenses"].map((item) => (
          <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>
            {item}
          </button>
        ))}
      </div>
      <SectionTitle
        title={
          tab === "Monthly"
            ? "Collection trend"
            : tab === "Payments"
              ? "Payment summary"
              : "Expense summary"
        }
        action="Jun 2025"
        onAction={() =>
          openPanel({
            title: "Report period",
            description: "Choose a month for this report.",
            icon: "calendar",
            fields: [{ label: "Month", options: ["June 2025", "May 2025", "April 2025"] }],
            primaryLabel: "Update report",
            successMessage: "Report period updated",
          })
        }
      />
      <article className="report-chart">
        <div className="report-bars">
          {[68, 76, 72, 84, 88, 80].map((v, i) => (
            <span key={i}>
              <i style={{ height: `${v}%` }} />
              <small>{["Jan", "Feb", "Mar", "Apr", "May", "Jun"][i]}</small>
            </span>
          ))}
        </div>
      </article>
      <SectionTitle title="Unit summary" />
      <div className="list-card">
        {["GF1", "GF2", "FF1", "FF2", "SF2"].map((unit, i) => (
          <button
            className="report-row"
            key={unit}
            onClick={() =>
              openPanel({
                title: `${unit} collection summary`,
                description:
                  i === 4 ? "This unit is currently vacant." : "June 2025 payment details.",
                icon: "chart",
                rows:
                  i === 4
                    ? [
                        ["Occupancy", "Vacant"],
                        ["Expected rent", "₹26,000"],
                      ]
                    : [
                        ["Collected", "₹22,000"],
                        ["Payment method", "UPI"],
                        ["Receipt status", "Issued"],
                      ],
              })
            }
          >
            <span className="house-code">{unit}</span>
            <span>
              <b>{i === 4 ? "Vacant" : "₹22,000 collected"}</b>
              <small>{i === 4 ? "No tenant assigned" : "Paid by UPI · Receipt issued"}</small>
            </span>
            <Status tone={i === 4 ? "blue" : "green"}>{i === 4 ? "Vacant" : "Paid"}</Status>
          </button>
        ))}
      </div>
      <button
        className="secondary download-report"
        onClick={() =>
          download(
            "teya-towers-june-2025.csv",
            "Unit,Status,Amount\nGF1,Paid,22000\nGF2,Pending,22000\nFF1,Paid,22000\nFF2,Paid,22000\nSF2,Vacant,0\n",
          )
        }
      >
        <Icon name="download" size={16} /> Download monthly CSV report
      </button>
    </div>
  );
}

function AdminDashboard({
  navigate,
  openPanel,
}: {
  navigate: (v: string) => void;
  openPanel: OpenPanel;
}) {
  return (
    <div className="page">
      <div className="greeting">
        <div>
          <span>TECHNICAL OPERATIONS</span>
          <h1>Systems are healthy</h1>
          <p>Last checked a few seconds ago.</p>
        </div>
        <div className="health-ring">
          <span>
            99.9<small>%</small>
          </span>
        </div>
      </div>
      <section className="system-card">
        <div>
          <span className="pulse" />
          <b>All core services operational</b>
        </div>
        <small>Auth, payments and notifications</small>
        <div className="service-row">
          <span>
            Login API <b>142ms</b>
          </span>
          <span>
            Payment gateway <b>Operational</b>
          </span>
        </div>
      </section>
      <SectionTitle title="Today" />
      <div className="admin-stats">
        <button onClick={() => navigate("Support")}>
          <span>
            <Icon name="support" />
          </span>
          <b>12</b>
          <small>Open tickets</small>
          <em>3 high priority</em>
        </button>
        <button
          onClick={() =>
            openPanel({
              title: "Payment errors",
              description: "Technical gateway errors only. No rent data is exposed.",
              icon: "activity",
              rows: [
                ["UPI timeout", "1 event · Recovered"],
                ["Receipt generation", "1 event · Retrying"],
                ["7-day trend", "Down 62%"],
              ],
            })
          }
        >
          <span>
            <Icon name="activity" />
          </span>
          <b>2</b>
          <small>Payment errors</small>
          <em className="calm">↓ 62% this week</em>
        </button>
      </div>
      <SectionTitle title="Priority queue" action="View all" onAction={() => navigate("Support")} />
      <div className="list-card">
        {["Payment stuck on processing", "Unable to reset password", "Receipt download failed"].map(
          (ticket, i) => (
            <button
              className="admin-ticket"
              key={ticket}
              onClick={() =>
                openPanel({
                  title: ticket,
                  description: `#SUP-${[2208, 2207, 2204][i]} · Technical support ticket`,
                  icon: "support",
                  rows: [
                    ["Priority", ["High", "Medium", "Low"][i]],
                    ["Requester", ["Aanya Rao", "Neha Iyer", "Arjun Shah"][i]],
                    ["Status", "Open"],
                  ],
                })
              }
            >
              <i className={`priority ${["high", "medium", "low"][i]}`} />
              <span>
                <b>{ticket}</b>
                <small>
                  #{[2208, 2207, 2204][i]} ·{" "}
                  {["Aanya Rao · 18 min ago", "Neha Iyer · 42 min ago", "Arjun Shah · 2 hr ago"][i]}
                </small>
              </span>
              <Status tone={(["red", "amber", "blue"] as const)[i]}>
                {["High", "Medium", "Low"][i]}
              </Status>
            </button>
          ),
        )}
      </div>
      <SectionTitle title="Error monitoring" />
      <article className="error-chart">
        <div>
          <span>
            <b>Login errors</b>
            <small>Last 7 days</small>
          </span>
          <strong>
            0.8% <em>Normal</em>
          </strong>
        </div>
        <div className="bars">
          {[32, 48, 24, 58, 38, 72, 30].map((x, i) => (
            <i key={i} style={{ height: `${x}%` }} />
          ))}
        </div>
        <div className="days">
          <span>M</span>
          <span>T</span>
          <span>W</span>
          <span>T</span>
          <span>F</span>
          <span>S</span>
          <span>S</span>
        </div>
      </article>
    </div>
  );
}

function SystemHealth({
  openPanel,
  notify,
}: {
  openPanel: OpenPanel;
  notify: (message: string) => void;
}) {
  const services = [
    ["Authentication API", "Operational", "142 ms"],
    ["Primary database", "Operational", "38 ms"],
    ["Cashfree webhooks", "Operational", "99.98%"],
    ["Push notifications", "Degraded", "1.8 s"],
  ];
  return (
    <div className="page">
      <div className="page-heading">
        <span>LIVE INFRASTRUCTURE</span>
        <h1>System health</h1>
        <p>APIs, data services and payment events.</p>
      </div>
      <section className="health-hero">
        <div className="health-ring large">
          <span>
            99.9<small>%</small>
          </span>
        </div>
        <div>
          <Status tone="green">All systems operational</Status>
          <h3>30-day uptime</h3>
          <p>Last refresh 24/06/2025, 10:42 AM</p>
        </div>
      </section>
      <SectionTitle
        title="Services"
        action="Refresh"
        onAction={() => notify("Service status refreshed just now")}
      />
      <div className="list-card service-list">
        {services.map((s, i) => (
          <button
            key={s[0]}
            onClick={() =>
              openPanel({
                title: s[0],
                description: "Live technical service information.",
                icon: "activity",
                rows: [
                  ["Status", s[1]],
                  ["Response", s[2]],
                  ["Last checked", "24/06/2025, 10:42 AM"],
                  ["30-day uptime", i === 3 ? "99.72%" : "99.98%"],
                ],
              })
            }
          >
            <span className={`service-dot ${i === 3 ? "warning" : ""}`} />
            <span>
              <b>{s[0]}</b>
              <small>{s[2]} response</small>
            </span>
            <Status tone={i === 3 ? "amber" : "green"}>{s[1]}</Status>
          </button>
        ))}
      </div>
      <SectionTitle title="Latest incident" />
      <article className="incident">
        <div>
          <span className="soft-icon green-bg">
            <Icon name="check" />
          </span>
          <div>
            <Status tone="green">Resolved</Status>
            <h3>Delayed payment webhook acknowledgements</h3>
          </div>
        </div>
        <p>
          Cashfree callbacks were delayed for 7 minutes. All 3 queued transactions were reconciled
          automatically.
        </p>
        <small>INC-204 · 23/06/2025 · 06:14–06:21 PM</small>
      </article>
      <SectionTitle title="Technical announcement" />
      <button
        className="announcement admin-announcement"
        onClick={() =>
          openPanel({
            title: "Scheduled database maintenance",
            description: "Routine technical maintenance with no expected downtime.",
            icon: "bell",
            rows: [
              ["Window", "25/06/2025, 02:00–02:15 AM"],
              ["Impact", "No expected downtime"],
              ["Owner", "Platform engineering"],
            ],
          })
        }
      >
        <span>
          <Icon name="bell" size={17} />
        </span>
        <div>
          <b>Scheduled database maintenance</b>
          <p>25/06/2025, 02:00–02:15 AM · No expected downtime</p>
        </div>
        <Icon name="chevron" size={17} />
      </button>
    </div>
  );
}

function Users({ openPanel }: { openPanel: OpenPanel }) {
  const [query, setQuery] = useState("");
  const [userType, setUserType] = useState("All");
  const userRows = [
    ["AR", "Aanya Rao", "Tenant · FF2", "Active"],
    ["VM", "Vikram Mehta", "House owner", "Active"],
    ["AS", "Arjun Shah", "Tenant · GF2", "Invite pending"],
    ["NI", "Neha Iyer", "Tenant · FF1", "Active"],
    ["MR", "Maya Rao", "Tenant · GF1", "Active"],
  ];
  const visibleUsers = userRows.filter(
    (u) =>
      (userType === "All" ||
        (userType === "Tenants" ? u[2].startsWith("Tenant") : u[2].includes("owner"))) &&
      `${u[1]} ${u[2]}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="page">
      <div className="page-heading action-heading">
        <div>
          <span>ACCOUNT MANAGEMENT</span>
          <h1>Users</h1>
          <p>Create and support building accounts.</p>
        </div>
        <button
          onClick={() =>
            openPanel({
              title: "Add user",
              description: "Create an app account. Property assignment remains owner-managed.",
              icon: "plus",
              fields: [
                { label: "Full name", placeholder: "Enter full name" },
                { label: "Mobile number", placeholder: "+91 98765 43210" },
                { label: "Role", options: ["Tenant", "House owner", "Technical admin"] },
              ],
              primaryLabel: "Send invite",
              successMessage: "User invitation sent",
            })
          }
        >
          <Icon name="plus" /> Add user
        </button>
      </div>
      <label className="search">
        <Icon name="users" size={18} />
        <input
          aria-label="Search users"
          placeholder="Search name, house or email"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <span>⌘K</span>
      </label>
      <div className="segmented">
        {["All", "Tenants", "Owners"].map((item) => (
          <button
            key={item}
            className={userType === item ? "active" : ""}
            onClick={() => setUserType(item)}
          >
            {item}
            {item === "All" ? " 12" : item === "Tenants" ? " 8" : " 2"}
          </button>
        ))}
      </div>
      <div className="list-card user-list">
        {visibleUsers.map((u, i) => (
          <button
            className="user-row"
            key={u[1]}
            onClick={() =>
              openPanel({
                title: u[1],
                description: `${u[2]} · Account details`,
                icon: "user",
                rows: [
                  ["Account status", u[3]],
                  ["Mobile", "+91 98765 43210"],
                  ["Last sign-in", "24/06/2025, 09:18 AM"],
                ],
                primaryLabel: u[3] === "Invite pending" ? "Resend invite" : "Send password reset",
                successMessage:
                  u[3] === "Invite pending" ? "Invitation resent" : "Password reset link sent",
              })
            }
          >
            <span className={`avatar small a${i}`}>{u[0]}</span>
            <span>
              <b>{u[1]}</b>
              <small>{u[2]}</small>
            </span>
            <Status tone={u[3] === "Invite pending" ? "amber" : "green"}>{u[3]}</Status>
            <Icon name="chevron" size={17} />
          </button>
        ))}
        {!visibleUsers.length && <p className="empty-state">No users match your search.</p>}
      </div>
      <p className="admin-note">
        <Icon name="shield" size={16} /> Admin access is limited to accounts and technical support.
        Property and rent data remain owner-managed.
      </p>
    </div>
  );
}

function Support({ openPanel }: { openPanel: OpenPanel }) {
  const [filter, setFilter] = useState("Open");
  return (
    <div className="page">
      <div className="page-heading">
        <span>HELP DESK</span>
        <h1>Support</h1>
        <p>Prioritise, reply and resolve technical issues.</p>
      </div>
      <div className="filter-row">
        {["Open", "Waiting", "Resolved"].map((x) => (
          <button key={x} className={x === filter ? "active" : ""} onClick={() => setFilter(x)}>
            {x}
            {x === "Open" && <i>12</i>}
          </button>
        ))}
      </div>
      <article className="featured-ticket">
        <div>
          <Status tone="red">High priority</Status>
          <small>18 MIN AGO</small>
        </div>
        <h3>Payment stuck on processing</h3>
        <p>“I tried UPI twice and the screen keeps loading. The amount hasn’t been debited.”</p>
        <div className="requester">
          <span className="avatar small">AR</span>
          <span>
            <b>Aanya Rao</b>
            <small>Tenant · FF2 · #SUP-2208</small>
          </span>
        </div>
        <div className="ticket-actions">
          <button
            className="secondary"
            onClick={() =>
              openPanel({
                title: "Payment stuck on processing",
                description: "#SUP-2208 · Aanya Rao · 18 min ago",
                icon: "support",
                rows: [
                  ["Priority", "High"],
                  ["Category", "Payment gateway"],
                  ["Status", "Open"],
                  ["Recent attempt", "UPI · No debit confirmed"],
                ],
              })
            }
          >
            Open details
          </button>
          <button
            className="primary compact"
            onClick={() =>
              openPanel({
                title: "Reply to Aanya",
                description: "#SUP-2208 · Your reply will be visible in the app.",
                icon: "support",
                fields: [{ label: "Message", placeholder: "Type a helpful response" }],
                primaryLabel: "Send reply",
                successMessage: "Reply sent to Aanya",
              })
            }
          >
            Reply
          </button>
        </div>
      </article>
      <SectionTitle title="Next in queue" />
      <div className="list-card">
        {[
          "Unable to reset password",
          "Receipt download failed",
          "App closes after login",
          "OTP arrives too late",
        ].map((x, i) => (
          <button
            className="queue-row"
            key={x}
            onClick={() =>
              openPanel({
                title: x,
                description: `#${2207 - i} · Technical support ticket`,
                icon: "support",
                rows: [
                  ["Priority", i === 0 ? "Medium" : "Low"],
                  ["Status", filter],
                  ["Received", `${i + 1} hour${i ? "s" : ""} ago`],
                ],
              })
            }
          >
            <span className={`priority ${i === 0 ? "medium" : "low"}`} />
            <span>
              <b>{x}</b>
              <small>
                #{2207 - i} · {i + 1}h ago
              </small>
            </span>
            <Status tone={i === 0 ? "amber" : "blue"}>{i === 0 ? "Medium" : "Low"}</Status>
          </button>
        ))}
      </div>
    </div>
  );
}

function Profile({
  role,
  startTour,
  openPanel,
}: {
  role: Role;
  startTour: () => void;
  openPanel: OpenPanel;
}) {
  const name = role === "Tenant" ? "Aanya Rao" : role === "Owner" ? "Vikram Mehta" : "Kavya Nair";
  const settings: [IconName, string][] = [
    ["user", "Personal information"],
    ["users", "Emergency contact · +91 98765 43210"],
    ["bell", "Notifications"],
    ["shield", "Password, privacy & security"],
    ["support", "Technical support"],
  ];
  const openSetting = (label: string, icon: IconName) => {
    if (label === "Technical support") {
      openPanel({
        title: label,
        description: "Get help with app access or technical issues.",
        icon,
        fields: [{ label: "Issue", placeholder: "Describe what you need help with" }],
        primaryLabel: "Submit ticket",
        successMessage: "Technical support ticket submitted",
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
                  { label: "New password", placeholder: "At least 8 characters" },
                ]
              : [
                  { label: "Full name", placeholder: name },
                  { label: "Mobile", placeholder: "+91 98765 43210" },
                ],
      primaryLabel: "Save changes",
      successMessage: "Account settings updated",
    });
  };
  return (
    <div className="page">
      <div className="profile-hero">
        <div className="avatar profile">
          {name
            .split(" ")
            .map((x) => x[0])
            .join("")}
        </div>
        <h1>{name}</h1>
        <p>{role} · Teya Towers</p>
        <button onClick={() => openSetting("Personal information", "user")}>Edit profile</button>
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
}: {
  type: "payment" | "request";
  close: () => void;
  success: (m: string) => void;
}) {
  const [method, setMethod] = useState("GPay");
  const [description, setDescription] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const submit = () => {
    if (type === "request" && description.trim().length < 8) {
      setError(true);
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      close();
      success(
        type === "payment" ? "Simulated payment completed" : "Request submitted successfully",
      );
    }, 1100);
  };
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <section className="sheet">
        <div className="handle" />
        <button className="sheet-close" onClick={close} aria-label="Close">
          <Icon name="close" />
        </button>
        {type === "payment" ? (
          <>
            <span className="sheet-icon">
              <Icon name="wallet" />
            </span>
            <h2>Pay ₹24,500</h2>
            <p>June rent and additional charges</p>
            <div className="simulation">
              <Icon name="shield" size={17} />
              <span>
                <b>Cashfree secure checkout · Simulation</b>
                <small>No money will be charged. UPI details stay private.</small>
              </span>
            </div>
            <label className="field-label">Payment method</label>
            <div className="upi-apps">
              {["GPay", "PhonePe", "BHIM", "Any UPI"].map((x) => (
                <button
                  className={method === x ? "active" : ""}
                  onClick={() => setMethod(x)}
                  key={x}
                >
                  <span>{x.slice(0, 2)}</span>
                  <b>{x}</b>
                </button>
              ))}
            </div>
            <div className="method-list compact-methods">
              {["Credit / debit card", "Net banking"].map((x, i) => (
                <button
                  className={method === x ? "active" : ""}
                  onClick={() => setMethod(x)}
                  key={x}
                >
                  <span className="method-icon">
                    <Icon name={i === 0 ? "card" : "building"} />
                  </span>
                  <b>{x}</b>
                  <i>{method === x && <Icon name="check" size={14} />}</i>
                </button>
              ))}
            </div>
            <button className="primary full" onClick={submit} disabled={loading}>
              {loading ? (
                <span className="spinner" />
              ) : (
                <>
                  Continue with {method} <Icon name="arrow" />
                </>
              )}
            </button>
          </>
        ) : (
          <>
            <span className="sheet-icon">
              <Icon name="tool" />
            </span>
            <h2>New request</h2>
            <p>Tell us what needs attention in FF2.</p>
            <label className="field-label" htmlFor="category">
              Category
            </label>
            <select id="category">
              <option>Plumbing</option>
              <option>Electrical</option>
              <option>Water supply</option>
              <option>Kitchen</option>
              <option>Other</option>
            </select>
            <label className="field-label" htmlFor="description">
              Describe the issue
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setError(false);
              }}
              placeholder="e.g. The kitchen tap has been leaking since this morning"
            />
            {error && <span className="field-error">Please add at least 8 characters.</span>}
            <label className="photo-button">
              <Icon name="camera" />
              <span>
                <b>Add photos</b>
                <small>Up to 4 images</small>
              </span>
              <Icon name="plus" />
              <input type="file" accept="image/*" multiple aria-label="Add request photos" />
            </label>
            <button className="primary full" onClick={submit} disabled={loading}>
              {loading ? (
                <span className="spinner" />
              ) : (
                <>
                  Submit request <Icon name="arrow" />
                </>
              )}
            </button>
          </>
        )}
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
  const submit = () => {
    setLoading(true);
    window.setTimeout(() => {
      panel.onPrimary?.();
      setLoading(false);
      close();
      success(panel.successMessage || "Done");
    }, 650);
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
                <b>{value}</b>
              </div>
            ))}
          </div>
        )}
        {panel.fields?.map((field) => (
          <label className="panel-field" key={field.label}>
            <span>{field.label}</span>
            {field.options ? (
              <select defaultValue={field.options[0]}>
                {field.options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            ) : (
              <input placeholder={field.placeholder} />
            )}
          </label>
        ))}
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

function Skeleton() {
  return (
    <div className="page skeleton-page" aria-label="Loading content" aria-busy="true">
      <div className="skeleton line short" />
      <div className="skeleton line title" />
      <div className="skeleton hero" />
      <div className="skeleton-grid">
        <i />
        <i />
        <i />
      </div>
      <div className="skeleton line section" />
      <div className="skeleton row" />
      <div className="skeleton row" />
      <div className="skeleton row" />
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
      "Pay rent securely, download receipts and follow maintenance requests without chasing updates.",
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
        {step === 0 && (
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

export default function App() {
  const [role, setRole] = useState<Role>("Tenant");
  const [active, setActive] = useState("Home");
  const [sheet, setSheet] = useState<"payment" | "request" | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [toast, setToast] = useState("");
  const [tour, setTour] = useState(() => localStorage.getItem("teya-onboarding-v2") !== "complete");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setActive(roleTabs[role][0].label);
  }, [role]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const navigate = (next: string) => {
    if (next === active) return;
    setLoading(true);
    setActive(next);
    window.setTimeout(() => setLoading(false), 420);
  };
  const switchRole = (next: Role) => {
    if (next === role) return;
    setLoading(true);
    setRole(next);
    window.setTimeout(() => setLoading(false), 520);
  };
  const closeTour = () => {
    localStorage.setItem("teya-onboarding-v2", "complete");
    setTour(false);
  };
  const download = (name: string, content: string) => {
    const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
    setToast("Report downloaded");
  };

  const renderPage = () => {
    if (active === "Profile")
      return <Profile role={role} startTour={() => setTour(true)} openPanel={setPanel} />;
    if (role === "Tenant") {
      if (active === "Payments")
        return <Payments openPay={() => setSheet("payment")} openPanel={setPanel} />;
      if (active === "Requests")
        return <Maintenance openRequest={() => setSheet("request")} openPanel={setPanel} />;
      return (
        <TenantHome navigate={navigate} pay={() => setSheet("payment")} openPanel={setPanel} />
      );
    }
    if (role === "Owner") {
      if (active === "Property") return <Houses openPanel={setPanel} />;
      if (active === "Reports") return <OwnerReports openPanel={setPanel} download={download} />;
      return <OwnerOverview navigate={navigate} openPanel={setPanel} />;
    }
    if (active === "Users") return <Users openPanel={setPanel} />;
    if (active === "Support") return <Support openPanel={setPanel} />;
    if (active === "System Health") return <SystemHealth openPanel={setPanel} notify={setToast} />;
    return <AdminDashboard navigate={navigate} openPanel={setPanel} />;
  };

  return (
    <main className="app-stage">
      <section className="phone-shell">
        <Header role={role} setRole={switchRole} openPanel={setPanel} />
        <div className="screen" key={`${role}-${active}`}>
          {loading ? <Skeleton /> : renderPage()}
        </div>
        <BottomNav role={role} active={active} setActive={navigate} />
        {sheet && <BottomSheet type={sheet} close={() => setSheet(null)} success={setToast} />}
        {panel && <ActionSheet panel={panel} close={() => setPanel(null)} success={setToast} />}
        {toast && (
          <div className="toast">
            <span>
              <Icon name="check" size={17} />
            </span>
            {toast}
          </div>
        )}
        {tour && <Tour role={role} setRole={switchRole} close={closeTour} />}
      </section>
    </main>
  );
}
