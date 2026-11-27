import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, Bell, BusFront, CalendarDays, CheckCircle2, ChevronRight, CircleHelp, CreditCard, Download, Filter, Info, LogOut,
  MapPin, Menu, MessageSquareText, Pencil, Plus, Search, Settings as Gear, UserRound, Users,
} from "lucide-react";
import { AppScreen, Initials, NotConnected, Pill, SegmentTabs, Toggle, cardClass } from "../../components/mobile";
import { cn, useToast } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { adminBookingsSample, analyticsSample, dashboardSample, shuttlesSample, usersSample, USE_SAMPLE } from "../../data/sample";
import { BrandImage } from "../auth/AuthParts";

const soft = "rounded-[10px] bg-[#eef4f2]";

function BusThumb({ className = "size-14" }) {
  return (
    <BrandImage
      src="/images/bus.png"
      className={cn("shrink-0 rounded-lg object-cover", className)}
      fallback={<span className={cn("grid shrink-0 place-items-center rounded-lg bg-primary-soft text-primary", className)}><BusFront className="size-6" aria-hidden="true" /></span>}
    />
  );
}

// ---------- Dashboard ----------
const statIcons = { bus: BusFront, users: Users, check: CheckCircle2 };

export function AdminDashboard() {
  const d = USE_SAMPLE ? dashboardSample : null; // TODO(api): GET /transport-admin/dashboard/
  const { user } = useAuth();
  const quick = [
    { to: "/admin/shuttles", label: "Manage Shuttles", icon: BusFront },
    { to: "/admin/bookings", label: "View Bookings", icon: CalendarDays },
    { to: "/admin/tracking", label: "Track Shuttles", icon: MapPin },
  ];
  return (
    <div className="min-h-dvh bg-[#073538]">
      <header className="text-white"><div className="mx-auto w-full max-w-[440px] px-[22px] pb-6 pt-[50px]">
        <div className="flex items-center justify-between">
          <Link to="/admin/more" aria-label="Menu"><Menu className="size-5" /></Link>
          <button type="button" aria-label="Notifications"><Bell className="size-5" /></button>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Initials text={(user?.first_name?.[0] || "A").toUpperCase()} className="size-12 text-lg text-ink" />
          <div>
            <p className="text-[15px] font-medium">Welcome, Admin!</p>
            <p className="text-[10px]">Campus Shuttle Management</p>
          </div>
        </div>
      </div></header>
      <div className="min-h-[calc(100dvh-150px)] rounded-t-[20px] bg-white pb-[100px] pt-5"><div className="mx-auto w-full max-w-[440px] px-[22px]">
        {!d ? (
          <NotConnected what="The dashboard" />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {d.stats.map((s, i) => {
                const Icon = statIcons[s.icon];
                return (
                  <div key={i} className={cn(soft, "flex items-center gap-3 p-3")}>
                    <span className="grid size-9 place-items-center rounded-full bg-white text-primary"><Icon className="size-5" aria-hidden="true" /></span>
                    <div><p className="text-[18px] font-medium leading-5 text-ink">{s.value}</p><p className="text-[9px] text-ink-soft">{s.label}</p></div>
                  </div>
                );
              })}
            </div>
            <h2 className="mb-3 mt-5 text-[13px] font-bold text-ink">Quick Actions</h2>
            <div className="grid grid-cols-3 gap-3">
              {quick.map(({ to, label, icon: Icon }) => (
                <Link key={to} to={to} className={cn(soft, "flex flex-col items-center gap-2 px-2 py-3 text-center text-[9px] text-ink")}>
                  <span className="grid size-9 place-items-center rounded-full bg-white text-primary"><Icon className="size-5" aria-hidden="true" /></span>
                  {label}
                </Link>
              ))}
            </div>
            <div className="mb-3 mt-5 flex items-center justify-between">
              <h2 className="text-[13px] font-bold text-ink">Recent Activities</h2>
              <Link to="/admin/bookings" className="flex items-center gap-1 text-[9px] font-medium text-primary">See all <ArrowRight className="size-3" aria-hidden="true" /></Link>
            </div>
            {d.activity.map((a) => (
              <div key={a.id} className={cn(soft, "flex items-center gap-3 p-3")}>
                <span className="grid size-8 place-items-center rounded-full bg-[#dcefe8] text-primary"><Bell className="size-4" aria-hidden="true" /></span>
                <div className="flex-1"><p className="text-[10px] font-bold text-ink">{a.text}</p><p className="text-[8px] text-ink-soft">{a.time}</p></div>
                <ChevronRight className="size-4 text-ink-soft" aria-hidden="true" />
              </div>
            ))}
          </>
        )}
      </div></div>
    </div>
  );
}

// ---------- Manage shuttles ----------
export function ManageShuttles() {
  const toast = useToast();
  const [tab, setTab] = useState("all");
  const [rows, setRows] = useState(USE_SAMPLE ? shuttlesSample : null); // TODO(api): GET /transport-admin/vehicles/, PATCH to activate or deactivate
  const count = (f) => (rows ? rows.filter(f).length : 0);
  const shown = rows?.filter((r) => tab === "all" || (tab === "active" ? r.active : !r.active));
  const tabs = [
    { value: "all", label: `All (${rows?.length ?? 0})` },
    { value: "active", label: `Active (${count((r) => r.active)})` },
    { value: "inactive", label: `Inactive (${count((r) => !r.active)})` },
  ];
  return (
    <AppScreen
      title="Manage Shuttles"
      center
      right={
        <button type="button" aria-label="Add shuttle" onClick={() => toast.info("Adding a shuttle needs the backend vehicles endpoint.")} className="grid size-8 place-items-center rounded-full bg-[#dff1e6] text-primary">
          <Plus className="size-5" />
        </button>
      }
    >
      <SegmentTabs tabs={tabs} value={tab} onChange={setTab} className="gap-3 [&>button]:h-9 [&>button]:text-[11px]" />
      <div className="mt-4 flex flex-col gap-3">
        {!shown && <NotConnected what="Shuttles" />}
        {shown?.map((s) => (
          <div key={s.id} className={cn(cardClass, "flex items-center gap-3 p-2")}>
            <BusThumb className="size-[60px]" />
            <div className="flex-1">
              <p className="text-[13px] font-medium text-ink">{s.name}</p>
              <p className={cn("flex items-center gap-1 text-[8px]", s.active ? "text-[#2a9d5c]" : "text-danger")}>
                <span className={cn("size-1.5 rounded-full", s.active ? "bg-[#2a9d5c]" : "bg-danger")} /> {s.active ? "Active" : "Inactive"}
              </p>
              <p className="flex items-center gap-1 text-[9px] text-ink-soft"><Info className="size-2.5" aria-hidden="true" /> capacity: {s.capacity}</p>
            </div>
            <Toggle checked={s.active} label={`${s.name} active`} onChange={(v) => setRows((r) => r.map((x) => (x.id === s.id ? { ...x, active: v } : x)))} />
            <ChevronRight className="size-4 text-ink-soft" aria-hidden="true" />
          </div>
        ))}
      </div>
      <button type="button" onClick={() => toast.info("Adding a shuttle needs the backend vehicles endpoint.")} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-primary text-[11px] font-semibold text-white">
        Add New Shuttle <Plus className="size-4" aria-hidden="true" />
      </button>
    </AppScreen>
  );
}

// ---------- Bookings ----------
const statusTone = { Upcoming: "green", Completed: "blue", Cancelled: "red" };
export function AdminBookings() {
  const [tab, setTab] = useState("All");
  const rows = USE_SAMPLE ? adminBookingsSample : null; // TODO(api): GET /transport-admin/bookings/
  const shown = rows?.filter((r) => tab === "All" || r.status === tab);
  return (
    <AppScreen title="Bookings" center right={<button type="button" aria-label="Filter bookings"><Filter className="size-5" strokeWidth={1.6} /></button>}>
      <SegmentTabs tabs={["All", "Upcoming", "Completed", "Cancelled"]} value={tab} onChange={setTab} className="gap-2 [&>button]:h-9 [&>button]:text-[10px]" />
      <div className="mt-4 flex flex-col gap-3">
        {!shown && <NotConnected what="Bookings" />}
        {shown?.map((b) => (
          <div key={b.id + b.ref + b.date} className={cn(cardClass, "flex items-center gap-3 p-3")}>
            <BusThumb className="size-12" />
            <div className="flex-1 text-[8px] text-ink-soft">
              <Pill tone={statusTone[b.status]}>{b.status}</Pill>
              <p className="mt-0.5 text-[10px] font-bold text-ink">{b.ref}</p>
              <p className="flex items-center gap-1"><CalendarDays className="size-2.5" aria-hidden="true" /> {b.date}</p>
              <p className="flex items-center gap-1"><MapPin className="size-2.5" aria-hidden="true" /> {b.route}</p>
              <p className="flex items-center gap-1"><Users className="size-2.5" aria-hidden="true" /> {b.pax}</p>
            </div>
            <ChevronRight className="size-4 text-ink-soft" aria-hidden="true" />
          </div>
        ))}
      </div>
    </AppScreen>
  );
}

// ---------- Analytics ----------
function TrendChart({ values, days }) {
  const w = 300, h = 120, max = 1500;
  const pts = values.map((v, i) => [30 + (i * (w - 40)) / (values.length - 1), h - (v / max) * h]);
  const line = pts.map(([x, y]) => `${x},${y}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h + 22}`} role="img" aria-label="Rides per day this week" className="w-full">
      {[0, 500, 1000, 1500].map((t) => (
        <g key={t}>
          <line x1="28" x2={w} y1={h - (t / max) * h} y2={h - (t / max) * h} stroke="#e6ecea" />
          <text x="0" y={h - (t / max) * h + 3} fontSize="8" fill="#555">{t === 0 ? "0" : t >= 1000 ? `${t / 1000}${t === 1500 ? ".5k" : "k"}` : t}</text>
        </g>
      ))}
      <polygon points={`${pts[0][0]},${h} ${line} ${pts.at(-1)[0]},${h}`} fill="#2e7d5b" opacity="0.12" />
      <polyline points={line} fill="none" stroke="#2e7d5b" strokeWidth="2" />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#2e7d5b" />)}
      {days.map((d, i) => <text key={d} x={pts[i][0]} y={h + 16} fontSize="8" textAnchor="middle" fill="#333">{d}</text>)}
    </svg>
  );
}

export function Analytics() {
  const a = USE_SAMPLE ? analyticsSample : null; // TODO(api): reports/trips and reports/bookings
  return (
    <AppScreen title="Analytics" center>
      {!a ? (
        <NotConnected what="Analytics" />
      ) : (
        <>
          <div className="flex justify-end"><span className="rounded-md bg-surface px-4 py-1.5 text-[10px] text-ink-soft">Last 30 Days</span></div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {[{ v: a.totalRides, l: "Total Rides", c: a.ridesChange, i: BusFront }, { v: a.activeUsers, l: "Active Users", c: a.usersChange, i: Users }].map(({ v, l, c, i: Icon }) => (
              <div key={l} className="rounded-lg border border-black/10 bg-surface p-3">
                <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-full bg-[#f5e9c8] text-primary"><Icon className="size-4" /></span><div><p className="text-[15px] font-medium leading-4 text-ink">{v}</p><p className="text-[8px] text-ink-soft">{l}</p></div></div>
                <p className="mt-1 text-[8px] text-[#2a9d5c]">↑ {c}</p>
              </div>
            ))}
          </div>
          <h2 className="mb-2 mt-5 text-[16px] font-bold text-ink">Ride Trends</h2>
          <TrendChart values={a.trend} days={a.days} />
          <div className="mb-3 mt-5 flex items-center justify-between"><h2 className="text-[16px] font-bold text-ink">Top Routes</h2><span className="flex items-center gap-1 text-[9px] font-medium text-primary">See all <ArrowRight className="size-3" /></span></div>
          {a.topRoutes.map((r) => (
            <div key={r.name} className="mb-3 flex items-center gap-3">
              <BusFront className="size-5 text-primary" aria-hidden="true" />
              <div className="flex-1">
                <div className="flex justify-between text-[10px] text-ink"><span className="font-medium">{r.name}</span><span className="text-ink-soft">{r.pct}%</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-[#e5ecea]"><div className="h-full rounded-full bg-[#5ccf84]" style={{ width: `${r.pct * 2}%` }} /></div>
              </div>
            </div>
          ))}
        </>
      )}
    </AppScreen>
  );
}

// ---------- Manage users ----------
export function ManageUsers() {
  const toast = useToast();
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const rows = USE_SAMPLE ? usersSample : null; // TODO(api): GET /transport-admin/students/ (search, filter), activate and deactivate
  const shown = rows?.filter((u) => `${u.name} ${u.matric}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <AppScreen title="Manage Users" center>
      <div className="flex h-9 items-center gap-2 rounded-lg bg-surface px-3">
        <Search className="size-4 text-ink" aria-hidden="true" />
        <input aria-label="Search by name or matric number" placeholder="Search by name or matric no…" value={q} onChange={(e) => setQ(e.target.value)} className="w-full bg-transparent text-[10px] outline-none placeholder:text-ink-soft" />
      </div>
      <SegmentTabs tabs={[{ value: "all", label: "All Users (8,750)" }, { value: "pending", label: "Pending (120)" }]} value={tab} onChange={setTab} className="mt-3 gap-3 [&>button]:h-9 [&>button]:text-[10px]" />
      <div className="mt-3 divide-y divide-black/10">
        {!shown && <NotConnected what="Users" />}
        {tab === "pending" && shown && <p className="py-8 text-center text-sm text-ink-soft">Pending approvals will show here.</p>}
        {tab === "all" && shown?.map((u) => (
          <div key={u.id} className="flex items-center gap-3 py-3">
            <Initials text={u.initials} className="size-12 bg-[#e3f1ee] text-[16px]" />
            <div className="flex-1">
              <p className="text-[11px] font-bold text-ink">{u.name}</p>
              <p className="text-[10px] text-ink-soft">{u.matric}</p>
              <p className="flex items-center gap-1 text-[8px] text-[#2a9d5c]"><span className="size-1.5 rounded-full bg-[#2a9d5c]" /> Active</p>
            </div>
            <button type="button" aria-label={`Edit ${u.name}`} onClick={() => toast.info("Editing users needs the backend endpoint.")} className="grid size-8 place-items-center rounded-full bg-surface"><Pencil className="size-3.5" /></button>
            <span className="px-1 text-ink" aria-hidden="true">•••</span>
          </div>
        ))}
      </div>
      {shown && <button type="button" onClick={() => toast.info("Export needs the backend endpoint.")} className="mt-6 flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-primary/40 bg-[#e3f5ea] text-[10px] text-ink">Export Users <Download className="size-3.5" /></button>}
    </AppScreen>
  );
}

// ---------- Settings and More ----------
const settingsRows = [
  { label: "Notification Settings", icon: Bell },
  { label: "System Preferences", icon: Gear },
  { label: "Manage Routes & Schedules", icon: CircleHelp },
  { label: "Payment Settings", icon: CreditCard },
  { label: "Support & Help", icon: MessageSquareText },
  { label: "About CFluxShuttle", icon: Info },
];

function LogOutRow() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <button type="button" onClick={async () => { await logout(); navigate("/admin/login", { replace: true }); }} className="mx-auto mt-6 flex items-center gap-2 text-[11px] font-semibold text-[#e53935]">
      <LogOut className="size-5" aria-hidden="true" /> Log Out
    </button>
  );
}

export function AdminSettings() {
  const { user } = useAuth();
  const toast = useToast();
  return (
    <AppScreen title="Settings" center>
      <div className="flex items-center gap-4">
        <Initials text={(user?.first_name?.[0] || "A").toUpperCase()} className="size-[76px] text-2xl" />
        <div className="flex-1">
          <p className="text-[16px] font-medium text-primary">Admin Profile</p>
          <p className="text-[9px] text-ink-soft">{user?.email || "admin@cfluxshuttle.com"}</p>
          <button type="button" onClick={() => toast.info("Editing the profile needs the backend endpoint.")} className="mt-2 flex h-8 w-full items-center justify-center gap-2 rounded-[10px] border border-[#5ccf84] bg-[#e3f5ea] text-[10px] font-medium text-ink"><Pencil className="size-3.5" /> Edit profile</button>
        </div>
      </div>
      <ul className="mt-3 divide-y divide-black/10">
        {settingsRows.map(({ label, icon: Icon }) => (
          <li key={label}>
            <button type="button" onClick={() => toast.info(`${label} is not built yet.`)} className="flex w-full items-center gap-4 py-4 text-left text-[11px] text-ink">
              <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" /> <span className="flex-1">{label}</span> <ChevronRight className="size-3 text-ink-soft" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <LogOutRow />
    </AppScreen>
  );
}

export function AdminMore() {
  const items = [
    { to: "/admin/users", label: "Manage Users", icon: Users },
    { to: "/admin/settings", label: "Settings", icon: Gear },
    { to: "/admin/tracking", label: "Live Tracking", icon: MapPin },
  ];
  return (
    <AppScreen title="More" center back={false}>
      <ul className="divide-y divide-black/10">
        {items.map(({ to, label, icon: Icon }) => (
          <li key={to}><Link to={to} className="flex items-center gap-4 py-4 text-[12px] text-ink"><Icon className="size-5" strokeWidth={1.6} aria-hidden="true" /><span className="flex-1">{label}</span><ChevronRight className="size-4 text-ink-soft" aria-hidden="true" /></Link></li>
        ))}
      </ul>
      <LogOutRow />
    </AppScreen>
  );
}
