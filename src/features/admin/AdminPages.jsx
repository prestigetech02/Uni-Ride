import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, Bell, BusFront, CalendarDays, CheckCircle2, ChevronRight, CircleHelp, CreditCard, Download, Filter, Info, LogOut,
  MapPin, Menu, MessageSquareText, Pencil, Plus, Search, Settings as Gear, Trash2, Users,
} from "lucide-react";
import { AppScreen, Initials, Pill, SegmentTabs, Toggle, cardClass } from "../../components/mobile";
import { Button, ConfirmDialog, EmptyState, ErrorState, Input, LoadingState, Modal, Select, cn, useToast } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import {
  adminBookingsSample, adminRoutesSample, adminTripsSample, analyticsSample, dashboardSample, demoAdmin, driversPickSample,
  shuttlesSample, trackingSample, usersSample, vehiclesPickSample, USE_SAMPLE,
} from "../../data/sample";
import {
  useAdminChangeTripStatus, useBookings, useCreateDriver, useCreateRoute, useCreateTrip, useCreateVehicle, useDeleteTrip,
  useDrivers, useRoutes, useTrips, useUniversities, useUpdateVehicle, useVehicles,
} from "../../hooks/api";
import { addDays, formatDateTime, formatTime, humanize, isSameDay, startOfDay, toIso } from "../../lib/format";
import { MapPreview } from "../../components/MapPreview";
import { BrandImage } from "../auth/AuthParts";

const soft = "rounded-[10px] bg-[#eef4f2]";
const bookingTone = { CONFIRMED: "green", COMPLETED: "blue", CANCELLED: "red", NO_SHOW: "grey", Upcoming: "green", Cancelled: "red" };
const tripTone = { SCHEDULED: "yellow", BOARDING: "yellow", IN_PROGRESS: "blue", COMPLETED: "green", CANCELLED: "grey" };

// Sample mode is a demo: a click must not fire a real request against a backend
// the demo may not have. Tell the presenter instead.
function demoBlocked(toast) {
  if (!USE_SAMPLE) return false;
  toast.info("Demo mode: this change is shown but not saved.");
  return true;
}

function BusThumb({ className = "size-14" }) {
  return (
    <BrandImage
      src="/images/bus.png"
      className={cn("shrink-0 rounded-lg object-cover", className)}
      fallback={<span className={cn("grid shrink-0 place-items-center rounded-lg bg-primary-soft text-primary", className)}><BusFront className="size-6" aria-hidden="true" /></span>}
    />
  );
}

function FullName({ first, last, username }) {
  return [first, last].filter(Boolean).join(" ") || username || "—";
}

// ---------- Dashboard ----------
const statIcons = { bus: BusFront, users: Users, check: CheckCircle2, calendar: CalendarDays };

export function AdminDashboard() {
  const { user: authUser } = useAuth();
  const user = authUser || (USE_SAMPLE ? demoAdmin : null);
  const vehiclesQ = useVehicles(!USE_SAMPLE);
  const tripsQ = useTrips(!USE_SAMPLE);
  const bookingsQ = useBookings(!USE_SAMPLE);
  const driversQ = useDrivers(!USE_SAMPLE);

  const quick = [
    { to: "/admin/shuttles", label: "Manage Shuttles", icon: BusFront },
    { to: "/admin/bookings", label: "View Bookings", icon: CalendarDays },
    { to: "/admin/schedules", label: "Schedules", icon: MapPin },
  ];

  const loading = !USE_SAMPLE && [vehiclesQ, tripsQ, bookingsQ].some((q) => q.isPending);
  const failed = !USE_SAMPLE && [vehiclesQ, tripsQ, bookingsQ].find((q) => q.isError);

  const d = USE_SAMPLE
    ? dashboardSample
    : {
        stats: [
          { label: "Active Shuttles", value: String((vehiclesQ.data || []).filter((v) => v.status === "ACTIVE").length), icon: "bus" },
          { label: "Trips Today", value: String((tripsQ.data || []).filter((t) => isSameDay(t.departure_time)).length), icon: "calendar" },
          { label: "Bookings", value: String((bookingsQ.data || []).length), icon: "check" },
          { label: "Drivers", value: driversQ.data ? String(driversQ.data.length) : "—", icon: "users" },
        ],
        activity: [...(bookingsQ.data || [])]
          .sort((a, b) => new Date(b.booked_at) - new Date(a.booked_at))
          .slice(0, 3)
          .map((b) => ({ id: b.id, text: `${b.booking_reference} · ${b.route_name}`, time: formatDateTime(b.booked_at) })),
      };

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
            <p className="text-[15px] font-medium">Welcome, {user?.first_name || "Admin"}!</p>
            <p className="text-[10px]">{user?.university_name || "Campus Shuttle Management"}</p>
          </div>
        </div>
      </div></header>
      <div className="min-h-[calc(100dvh-150px)] rounded-t-[20px] bg-white pb-[100px] pt-5"><div className="mx-auto w-full max-w-[440px] px-[22px]">
        {loading ? (
          <LoadingState label="Loading dashboard" />
        ) : failed ? (
          <ErrorState error={failed.error} onRetry={failed.refetch} title="Couldn't load the dashboard" />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {d.stats.map((s, i) => {
                const Icon = statIcons[s.icon] || BusFront;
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
            {d.activity.length === 0 && <EmptyState title="No activity yet" message="Bookings will show up here as students ride." />}
            {d.activity.map((a) => (
              <div key={a.id} className={cn(soft, "mb-2 flex items-center gap-3 p-3")}>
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
const emptyVehicle = { registration_number: "", vehicle_type: "BUS", brand: "", model: "", color: "", capacity: "" };

export function ManageShuttles() {
  const toast = useToast();
  const [tab, setTab] = useState("all");
  const [sampleRows, setSampleRows] = useState(shuttlesSample);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyVehicle);
  const [formError, setFormError] = useState("");

  const vehiclesQ = useVehicles(!USE_SAMPLE);
  const updateVehicle = useUpdateVehicle();
  const createVehicle = useCreateVehicle();

  const rows = USE_SAMPLE
    ? sampleRows
    : (vehiclesQ.data || []).map((v) => ({
        id: v.id,
        name: v.registration_number,
        sub: [v.brand, v.model].filter(Boolean).join(" "),
        active: v.status === "ACTIVE",
        status: v.status,
        capacity: v.capacity,
      }));

  const count = (f) => rows.filter(f).length;
  const shown = rows.filter((r) => tab === "all" || (tab === "active" ? r.active : !r.active));
  const tabs = [
    { value: "all", label: `All (${rows.length})` },
    { value: "active", label: `Active (${count((r) => r.active)})` },
    { value: "inactive", label: `Inactive (${count((r) => !r.active)})` },
  ];

  function setActive(row, value) {
    if (USE_SAMPLE) {
      setSampleRows((list) => list.map((x) => (x.id === row.id ? { ...x, active: value } : x)));
      return;
    }
    updateVehicle.mutate(
      { id: row.id, status: value ? "ACTIVE" : "INACTIVE" },
      {
        onSuccess: () => toast.success(`${row.name} is now ${value ? "active" : "inactive"}.`),
        onError: (error) => toast.error(error.message || "Could not update the shuttle."),
      }
    );
  }

  function submit(event) {
    event.preventDefault();
    setFormError("");
    if (!form.registration_number.trim() || !form.brand.trim() || !form.model.trim() || !form.capacity) {
      setFormError("Registration number, brand, model and capacity are required.");
      return;
    }
    if (USE_SAMPLE) {
      // Demo: add the row locally so the flow is visible, but save nothing.
      setSampleRows((list) => [
        ...list,
        {
          id: Math.max(0, ...list.map((r) => r.id)) + 1,
          name: form.registration_number.trim(),
          sub: [form.brand, form.model].filter(Boolean).join(" "),
          active: true,
          capacity: Number(form.capacity),
        },
      ]);
      toast.success("Shuttle added (demo — not saved).");
      setOpen(false);
      setForm(emptyVehicle);
      return;
    }
    createVehicle.mutate(
      {
        registration_number: form.registration_number.trim(),
        vehicle_type: form.vehicle_type,
        brand: form.brand.trim(),
        model: form.model.trim(),
        color: form.color.trim(),
        capacity: Number(form.capacity),
        status: "ACTIVE",
      },
      {
        onSuccess: () => {
          toast.success("Shuttle added.");
          setOpen(false);
          setForm(emptyVehicle);
        },
        onError: (error) => setFormError(error.message || "Could not add the shuttle."),
      }
    );
  }

  return (
    <AppScreen
      title="Manage Shuttles"
      center
      right={
        <button type="button" aria-label="Add shuttle" onClick={() => setOpen(true)} className="grid size-8 place-items-center rounded-full bg-[#dff1e6] text-primary">
          <Plus className="size-5" />
        </button>
      }
    >
      <SegmentTabs tabs={tabs} value={tab} onChange={setTab} className="gap-3 [&>button]:h-9 [&>button]:text-[11px]" />
      <div className="mt-4 flex flex-col gap-3">
        {!USE_SAMPLE && vehiclesQ.isPending && <LoadingState label="Loading shuttles" />}
        {!USE_SAMPLE && vehiclesQ.isError && <ErrorState error={vehiclesQ.error} onRetry={vehiclesQ.refetch} title="Couldn't load shuttles" />}
        {!vehiclesQ.isPending && !vehiclesQ.isError && shown.length === 0 && (
          <EmptyState title="No shuttles yet" message="Add your first shuttle to start scheduling trips." />
        )}
        {shown.map((s) => (
          <div key={s.id} className={cn(cardClass, "flex items-center gap-3 p-2")}>
            <BusThumb className="size-[60px]" />
            <div className="flex-1">
              <p className="text-[13px] font-medium text-ink">{s.name}</p>
              {s.sub && <p className="text-[8px] text-ink-soft">{s.sub}</p>}
              <p className={cn("flex items-center gap-1 text-[8px]", s.active ? "text-[#2a9d5c]" : "text-danger")}>
                <span className={cn("size-1.5 rounded-full", s.active ? "bg-[#2a9d5c]" : "bg-danger")} /> {s.status ? humanize(s.status) : s.active ? "Active" : "Inactive"}
              </p>
              <p className="flex items-center gap-1 text-[9px] text-ink-soft"><Info className="size-2.5" aria-hidden="true" /> capacity: {s.capacity}</p>
            </div>
            <Toggle checked={s.active} label={`${s.name} active`} onChange={(v) => setActive(s, v)} />
            <ChevronRight className="size-4 text-ink-soft" aria-hidden="true" />
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setOpen(true)} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-primary text-[11px] font-semibold text-white">
        Add New Shuttle <Plus className="size-4" aria-hidden="true" />
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add a shuttle"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form="vehicle-form" loading={createVehicle.isPending}>Add shuttle</Button>
          </>
        }
      >
        <form id="vehicle-form" onSubmit={submit} className="flex flex-col gap-3">
          <Input label="Registration number" value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value })} placeholder="e.g. LAG-123-XY" />
          <Select label="Type" value={form.vehicle_type} onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })}>
            {["BUS", "MINIBUS", "VAN", "CAR"].map((t) => <option key={t} value={t}>{humanize(t)}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
            <Input label="Model" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Colour" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
            <Input label="Capacity" type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
          </div>
          {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
        </form>
      </Modal>
    </AppScreen>
  );
}

// ---------- Bookings ----------
const bookingTabs = [
  { value: "All", label: "All" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "NO_SHOW", label: "No show" },
];

export function AdminBookings() {
  const [tab, setTab] = useState("All");
  const bookingsQ = useBookings(!USE_SAMPLE);

  const rows = USE_SAMPLE
    ? adminBookingsSample
    : (bookingsQ.data || []).map((b) => ({
        id: b.id,
        status: b.status,
        ref: b.booking_reference,
        date: formatDateTime(b.booked_at),
        route: b.route_name,
        who: b.driver_username || b.vehicle_registration || "—",
      }));
  const shown = rows.filter((r) => tab === "All" || r.status === tab);

  return (
    <AppScreen title="Bookings" center right={<button type="button" aria-label="Filter bookings"><Filter className="size-5" strokeWidth={1.6} /></button>}>
      <SegmentTabs tabs={bookingTabs} value={tab} onChange={setTab} className="gap-2 [&>button]:h-9 [&>button]:text-[10px]" />
      <div className="mt-4 flex flex-col gap-3">
        {!USE_SAMPLE && bookingsQ.isPending && <LoadingState label="Loading bookings" />}
        {!USE_SAMPLE && bookingsQ.isError && <ErrorState error={bookingsQ.error} onRetry={bookingsQ.refetch} title="Couldn't load bookings" />}
        {!bookingsQ.isPending && !bookingsQ.isError && shown.length === 0 && <EmptyState title="No bookings here" message="Bookings appear as soon as students book a trip." />}
        {shown.map((b) => (
          <div key={b.id} className={cn(cardClass, "flex items-center gap-3 p-3")}>
            <BusThumb className="size-12" />
            <div className="flex-1 text-[8px] text-ink-soft">
              <Pill tone={bookingTone[b.status] || "grey"}>{USE_SAMPLE ? b.status : humanize(b.status)}</Pill>
              <p className="mt-0.5 text-[10px] font-bold text-ink">{b.ref}</p>
              <p className="flex items-center gap-1"><CalendarDays className="size-2.5" aria-hidden="true" /> {b.date}</p>
              <p className="flex items-center gap-1"><MapPin className="size-2.5" aria-hidden="true" /> {b.route}</p>
              <p className="flex items-center gap-1"><Users className="size-2.5" aria-hidden="true" /> {USE_SAMPLE ? b.pax : b.who}</p>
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
  const w = 300, h = 120;
  const max = Math.max(...values, 1);
  const pts = values.map((v, i) => [30 + (i * (w - 40)) / Math.max(values.length - 1, 1), h - (v / max) * h]);
  const line = pts.map(([x, y]) => `${x},${y}`).join(" ");
  const ticks = [0, max / 2, max];
  return (
    <svg viewBox={`0 0 ${w} ${h + 22}`} role="img" aria-label="Rides per day this week" className="w-full">
      {ticks.map((t) => (
        <g key={t}>
          <line x1="28" x2={w} y1={h - (t / max) * h} y2={h - (t / max) * h} stroke="#e6ecea" />
          <text x="0" y={h - (t / max) * h + 3} fontSize="8" fill="#555">{Math.round(t)}</text>
        </g>
      ))}
      {pts.length > 1 && <polygon points={`${pts[0][0]},${h} ${line} ${pts.at(-1)[0]},${h}`} fill="#2e7d5b" opacity="0.12" />}
      <polyline points={line} fill="none" stroke="#2e7d5b" strokeWidth="2" />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#2e7d5b" />)}
      {days.map((d, i) => <text key={`${d}-${i}`} x={pts[i][0]} y={h + 16} fontSize="8" textAnchor="middle" fill="#333">{d}</text>)}
    </svg>
  );
}

export function Analytics() {
  const tripsQ = useTrips(!USE_SAMPLE);
  const bookingsQ = useBookings(!USE_SAMPLE);

  const loading = !USE_SAMPLE && (tripsQ.isPending || bookingsQ.isPending);
  const failed = !USE_SAMPLE && (tripsQ.error || bookingsQ.error);

  let a = analyticsSample;
  if (!USE_SAMPLE) {
    const bookings = bookingsQ.data || [];
    const trips = tripsQ.data || [];
    const days = Array.from({ length: 7 }, (_, i) => addDays(startOfDay(), i - 6));
    const trend = days.map((d) => bookings.filter((b) => isSameDay(b.booked_at, d)).length);
    const byRoute = new Map();
    for (const b of bookings) byRoute.set(b.route_name, (byRoute.get(b.route_name) || 0) + 1);
    const total = bookings.length || 1;
    a = {
      totalRides: String(bookings.filter((b) => b.status === "COMPLETED").length),
      ridesChange: `${trips.length} trips`,
      activeUsers: String(new Set(bookings.map((b) => b.student)).size),
      usersChange: `${bookings.length} bookings`,
      trend,
      days: days.map((d) => d.toLocaleDateString("en-NG", { weekday: "short" })),
      topRoutes: [...byRoute.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4).map(([name, count]) => ({ name, pct: Math.round((count / total) * 100) })),
    };
  }

  return (
    <AppScreen title="Analytics" center>
      {loading ? (
        <LoadingState label="Loading analytics" />
      ) : failed ? (
        <ErrorState error={failed} onRetry={() => { tripsQ.refetch(); bookingsQ.refetch(); }} title="Couldn't load analytics" />
      ) : (
        <>
          <div className="flex justify-end"><span className="rounded-md bg-surface px-4 py-1.5 text-[10px] text-ink-soft">Last 7 Days</span></div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {[{ v: a.totalRides, l: "Completed Rides", c: a.ridesChange, i: BusFront }, { v: a.activeUsers, l: "Active Riders", c: a.usersChange, i: Users }].map(({ v, l, c, i: Icon }) => (
              <div key={l} className="rounded-lg border border-black/10 bg-surface p-3">
                <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-full bg-[#f5e9c8] text-primary"><Icon className="size-4" /></span><div><p className="text-[15px] font-medium leading-4 text-ink">{v}</p><p className="text-[8px] text-ink-soft">{l}</p></div></div>
                <p className="mt-1 text-[8px] text-[#2a9d5c]">{c}</p>
              </div>
            ))}
          </div>
          <h2 className="mb-2 mt-5 text-[16px] font-bold text-ink">Booking Trends</h2>
          <TrendChart values={a.trend} days={a.days} />
          <div className="mb-3 mt-5 flex items-center justify-between"><h2 className="text-[16px] font-bold text-ink">Top Routes</h2><span className="flex items-center gap-1 text-[9px] font-medium text-primary">See all <ArrowRight className="size-3" /></span></div>
          {a.topRoutes.length === 0 && <EmptyState title="No route data yet" message="Route totals appear after the first bookings." />}
          {a.topRoutes.map((r) => (
            <div key={r.name} className="mb-3 flex items-center gap-3">
              <BusFront className="size-5 text-primary" aria-hidden="true" />
              <div className="flex-1">
                <div className="flex justify-between text-[10px] text-ink"><span className="font-medium">{r.name}</span><span className="text-ink-soft">{r.pct}%</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-[#e5ecea]"><div className="h-full rounded-full bg-[#5ccf84]" style={{ width: `${r.pct}%` }} /></div>
              </div>
            </div>
          ))}
        </>
      )}
    </AppScreen>
  );
}

// ---------- Manage users ----------
const emptyDriver = { username: "", email: "", first_name: "", last_name: "", phone_number: "", password: "", university: "" };

export function ManageUsers() {
  const toast = useToast();
  const [tab, setTab] = useState("drivers");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyDriver);
  const [formError, setFormError] = useState("");

  const driversQ = useDrivers(!USE_SAMPLE && tab === "drivers");
  const universitiesQ = useUniversities(!USE_SAMPLE && open);
  const createDriver = useCreateDriver();

  const rows = USE_SAMPLE
    ? usersSample
    : (driversQ.data || []).map((u) => ({
        id: u.id,
        name: FullName(u),
        matric: u.email,
        initials: (u.first_name?.[0] || u.username?.[0] || "D").toUpperCase() + (u.last_name?.[0] || "").toUpperCase(),
        role: u.role,
      }));
  const shown = rows.filter((u) => `${u.name} ${u.matric}`.toLowerCase().includes(q.toLowerCase()));

  function submit(event) {
    event.preventDefault();
    setFormError("");
    if (!form.username.trim() || !form.email.trim() || form.password.length < 8) {
      setFormError("Username, email and a password of at least 8 characters are required.");
      return;
    }
    if (demoBlocked(toast)) return;
    createDriver.mutate(
      {
        username: form.username.trim(),
        email: form.email.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        phone_number: form.phone_number.trim(),
        password: form.password,
        ...(form.university ? { university: Number(form.university) } : {}),
      },
      {
        onSuccess: () => {
          toast.success("Driver account created.");
          setOpen(false);
          setForm(emptyDriver);
        },
        onError: (error) => setFormError(error.message || "Could not create the driver."),
      }
    );
  }

  return (
    <AppScreen
      title="Manage Users"
      center
      right={<button type="button" aria-label="Add driver" onClick={() => setOpen(true)} className="grid size-8 place-items-center rounded-full bg-[#dff1e6] text-primary"><Plus className="size-5" /></button>}
    >
      <div className="flex h-9 items-center gap-2 rounded-lg bg-surface px-3">
        <Search className="size-4 text-ink" aria-hidden="true" />
        <input aria-label="Search users" placeholder="Search by name or email…" value={q} onChange={(e) => setQ(e.target.value)} className="w-full bg-transparent text-[10px] outline-none placeholder:text-ink-soft" />
      </div>
      <SegmentTabs tabs={[{ value: "drivers", label: "Drivers" }, { value: "students", label: "Students" }]} value={tab} onChange={setTab} className="mt-3 gap-3 [&>button]:h-9 [&>button]:text-[10px]" />
      <div className="mt-3 divide-y divide-black/10">
        {tab === "students" ? (
          <EmptyState title="Student directory isn't available" message="This backend exposes only /auth/drivers/. There is no students list endpoint yet, so students cannot be listed or edited here." />
        ) : !USE_SAMPLE && driversQ.isPending ? (
          <LoadingState label="Loading drivers" />
        ) : !USE_SAMPLE && driversQ.isError ? (
          <ErrorState error={driversQ.error} onRetry={driversQ.refetch} title="Couldn't load drivers" />
        ) : shown.length === 0 ? (
          <EmptyState title="No drivers yet" message="Create a driver account with the + button." />
        ) : (
          shown.map((u) => (
            <div key={u.id} className="flex items-center gap-3 py-3">
              <Initials text={u.initials} className="size-12 bg-[#e3f1ee] text-[16px]" />
              <div className="flex-1">
                <p className="text-[11px] font-bold text-ink">{u.name}</p>
                <p className="text-[10px] text-ink-soft">{u.matric}</p>
                <p className="flex items-center gap-1 text-[8px] text-[#2a9d5c]"><span className="size-1.5 rounded-full bg-[#2a9d5c]" /> {u.role ? humanize(u.role) : "Active"}</p>
              </div>
              <button type="button" aria-label={`Edit ${u.name}`} onClick={() => toast.info("Editing users needs a profile update endpoint, which this backend does not have yet.")} className="grid size-8 place-items-center rounded-full bg-surface"><Pencil className="size-3.5" /></button>
            </div>
          ))
        )}
      </div>
      {tab === "drivers" && <button type="button" onClick={() => toast.info("Export needs a reports endpoint, which this backend does not have yet.")} className="mt-6 flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-primary/40 bg-[#e3f5ea] text-[10px] text-ink">Export Users <Download className="size-3.5" /></button>}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add a driver"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form="driver-form" loading={createDriver.isPending}>Create driver</Button>
          </>
        }
      >
        <form id="driver-form" onSubmit={submit} className="flex flex-col gap-3">
          <Input label="Username (driver ID)" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="First name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
            <Input label="Last name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
          </div>
          <Input label="Phone number" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} />
          <Input label="Password (min 8 characters)" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <Select label="University" value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })}>
            <option value="">Use my university</option>
            {(universitiesQ.data || []).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </Select>
          {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
        </form>
      </Modal>
    </AppScreen>
  );
}

// ---------- Schedules (new screen: trips + routes) ----------
const emptyTrip = { route_id: "", vehicle_id: "", driver_id: "", departure_time: "", arrival_time: "" };
const emptyRoute = { name: "", code: "", description: "" };

export function AdminSchedules() {
  const toast = useToast();
  const [tab, setTab] = useState("trips");
  const [tripOpen, setTripOpen] = useState(false);
  const [routeOpen, setRouteOpen] = useState(false);
  const [tripForm, setTripForm] = useState(emptyTrip);
  const [routeForm, setRouteForm] = useState(emptyRoute);
  const [tripError, setTripError] = useState("");
  const [routeError, setRouteError] = useState("");
  const [deleting, setDeleting] = useState(null);

  const tripsQ = useTrips(!USE_SAMPLE);
  const routesQ = useRoutes(!USE_SAMPLE);
  const vehiclesQ = useVehicles(!USE_SAMPLE);
  const driversQ = useDrivers(!USE_SAMPLE);

  const createTrip = useCreateTrip();
  const deleteTrip = useDeleteTrip();
  const changeStatus = useAdminChangeTripStatus();
  const createRoute = useCreateRoute();

  const trips = USE_SAMPLE ? adminTripsSample : tripsQ.data || [];
  const routes = USE_SAMPLE ? adminRoutesSample : routesQ.data || [];
  const vehicles = USE_SAMPLE ? vehiclesPickSample : vehiclesQ.data || [];
  const drivers = USE_SAMPLE ? driversPickSample : driversQ.data || [];

  function submitTrip(event) {
    event.preventDefault();
    setTripError("");
    if (!tripForm.route_id || !tripForm.vehicle_id || !tripForm.driver_id || !tripForm.departure_time || !tripForm.arrival_time) {
      setTripError("Choose a route, shuttle and driver, then set both times.");
      return;
    }
    if (new Date(tripForm.arrival_time) <= new Date(tripForm.departure_time)) {
      setTripError("Arrival must be after departure.");
      return;
    }
    if (demoBlocked(toast)) return;
    createTrip.mutate(
      {
        route_id: Number(tripForm.route_id),
        vehicle_id: Number(tripForm.vehicle_id),
        driver_id: Number(tripForm.driver_id),
        departure_time: toIso(tripForm.departure_time),
        arrival_time: toIso(tripForm.arrival_time),
      },
      {
        onSuccess: () => {
          toast.success("Trip scheduled.");
          setTripOpen(false);
          setTripForm(emptyTrip);
        },
        onError: (error) => setTripError(error.message || "Could not schedule the trip."),
      }
    );
  }

  function submitRoute(event) {
    event.preventDefault();
    setRouteError("");
    if (!routeForm.name.trim() || !routeForm.code.trim()) {
      setRouteError("Name and code are required.");
      return;
    }
    if (demoBlocked(toast)) return;
    createRoute.mutate(
      { name: routeForm.name.trim(), code: routeForm.code.trim(), description: routeForm.description.trim(), status: "ACTIVE" },
      {
        onSuccess: () => {
          toast.success("Route created.");
          setRouteOpen(false);
          setRouteForm(emptyRoute);
        },
        onError: (error) => setRouteError(error.message || "Could not create the route."),
      }
    );
  }

  return (
    <AppScreen
      title="Schedules"
      center
      right={
        <button type="button" aria-label="Add" onClick={() => (tab === "trips" ? setTripOpen(true) : setRouteOpen(true))} className="grid size-8 place-items-center rounded-full bg-[#dff1e6] text-primary">
          <Plus className="size-5" />
        </button>
      }
    >
      <SegmentTabs tabs={[{ value: "trips", label: "Trips" }, { value: "routes", label: "Routes" }]} value={tab} onChange={setTab} className="gap-3 [&>button]:h-9 [&>button]:text-[11px]" />

      {tab === "trips" ? (
        <div className="mt-4 flex flex-col gap-3">
          {!USE_SAMPLE && tripsQ.isPending && <LoadingState label="Loading trips" />}
          {!USE_SAMPLE && tripsQ.isError && <ErrorState error={tripsQ.error} onRetry={tripsQ.refetch} title="Couldn't load trips" />}
          {(USE_SAMPLE || (!tripsQ.isPending && !tripsQ.isError)) && trips.length === 0 && (
            <EmptyState title="No trips scheduled" message="Create a route, a shuttle and a driver, then schedule the first trip." />
          )}
          {trips.map((t) => (
            <div key={t.id} className={cn(cardClass, "p-3")}>
              <div className="flex items-center gap-2">
                <Pill tone={tripTone[t.status] || "grey"} className="text-[8px]">{humanize(t.status)}</Pill>
                <p className="flex-1 text-[10px] font-bold text-ink">{t.route_name}</p>
                <button type="button" aria-label="Delete trip" onClick={() => setDeleting(t)} className="text-danger"><Trash2 className="size-3.5" /></button>
              </div>
              <p className="mt-1 text-[9px] text-ink-soft">{formatDateTime(t.departure_time)} → {formatTime(t.arrival_time)}</p>
              <p className="text-[9px] text-ink-soft">{t.vehicle_registration} · {t.driver_username} · {t.available_seats} seats left</p>
              <div className="mt-2 flex items-center gap-2">
                <label htmlFor={`status-${t.id}`} className="text-[8px] text-ink-soft">Status</label>
                <select
                  id={`status-${t.id}`}
                  value={t.status}
                  onChange={(e) => {
                    if (demoBlocked(toast)) return;
                    changeStatus.mutate({ id: t.id, status: e.target.value }, {
                      onSuccess: () => toast.success("Trip status updated."),
                      onError: (error) => toast.error(error.message || "The backend rejected the status change."),
                    });
                  }}
                  className="rounded-md border border-line bg-white px-2 py-1 text-[9px] text-ink"
                >
                  {["SCHEDULED", "BOARDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {!USE_SAMPLE && routesQ.isPending && <LoadingState label="Loading routes" />}
          {!USE_SAMPLE && routesQ.isError && <ErrorState error={routesQ.error} onRetry={routesQ.refetch} title="Couldn't load routes" />}
          {(USE_SAMPLE || (!routesQ.isPending && !routesQ.isError)) && routes.length === 0 && (
            <EmptyState title="No routes yet" message="Create a route so trips can be scheduled on it." />
          )}
          {routes.map((r) => (
            <div key={r.id} className={cn(cardClass, "flex items-center gap-3 p-3")}>
              <div className="flex-1">
                <p className="text-[11px] font-bold text-ink">{r.name}</p>
                <p className="text-[9px] text-ink-soft">{r.code} · {(r.stops || []).length} stops</p>
              </div>
              <Pill tone={r.status === "ACTIVE" ? "green" : "grey"} className="text-[8px]">{humanize(r.status)}</Pill>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={tripOpen}
        onClose={() => setTripOpen(false)}
        title="Schedule a trip"
        footer={
          <>
            <Button variant="secondary" onClick={() => setTripOpen(false)}>Cancel</Button>
            <Button type="submit" form="trip-form" loading={createTrip.isPending}>Schedule</Button>
          </>
        }
      >
        <form id="trip-form" onSubmit={submitTrip} className="flex flex-col gap-3">
          <Select label="Route" value={tripForm.route_id} onChange={(e) => setTripForm({ ...tripForm, route_id: e.target.value })}>
            <option value="">Choose a route</option>
            {routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </Select>
          <Select label="Shuttle" value={tripForm.vehicle_id} onChange={(e) => setTripForm({ ...tripForm, vehicle_id: e.target.value })}>
            <option value="">Choose a shuttle</option>
            {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_number} ({v.capacity} seats)</option>)}
          </Select>
          <Select label="Driver" value={tripForm.driver_id} onChange={(e) => setTripForm({ ...tripForm, driver_id: e.target.value })}>
            <option value="">Choose a driver</option>
            {drivers.map((d) => <option key={d.id} value={d.id}>{FullName(d)}</option>)}
          </Select>
          <Input label="Departure" type="datetime-local" value={tripForm.departure_time} onChange={(e) => setTripForm({ ...tripForm, departure_time: e.target.value })} />
          <Input label="Arrival" type="datetime-local" value={tripForm.arrival_time} onChange={(e) => setTripForm({ ...tripForm, arrival_time: e.target.value })} />
          {tripError && <p role="alert" className="text-sm text-danger">{tripError}</p>}
          {(driversQ.isError || vehiclesQ.isError) && <p className="text-xs text-ink-soft">Could not load drivers or shuttles. Create them first.</p>}
        </form>
      </Modal>

      <Modal
        open={routeOpen}
        onClose={() => setRouteOpen(false)}
        title="Create a route"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRouteOpen(false)}>Cancel</Button>
            <Button type="submit" form="route-form" loading={createRoute.isPending}>Create route</Button>
          </>
        }
      >
        <form id="route-form" onSubmit={submitRoute} className="flex flex-col gap-3">
          <Input label="Route name" value={routeForm.name} onChange={(e) => setRouteForm({ ...routeForm, name: e.target.value })} placeholder="e.g. North Campus → Main Gate" />
          <Input label="Route code" value={routeForm.code} onChange={(e) => setRouteForm({ ...routeForm, code: e.target.value })} placeholder="e.g. NC-MG" />
          <Input label="Description" value={routeForm.description} onChange={(e) => setRouteForm({ ...routeForm, description: e.target.value })} />
          {routeError && <p role="alert" className="text-sm text-danger">{routeError}</p>}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this trip?"
        message={deleting ? `${deleting.route_name} on ${formatDateTime(deleting.departure_time)} will be removed.` : ""}
        confirmLabel="Delete trip"
        loading={deleteTrip.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting || demoBlocked(toast)) return;
          deleteTrip.mutate(deleting.id, {
            onSuccess: () => { toast.success("Trip deleted."); setDeleting(null); },
            onError: (error) => { toast.error(error.message || "Could not delete the trip."); setDeleting(null); },
          });
        }}
      />
    </AppScreen>
  );
}

// ---------- Settings and More ----------
const settingsRows = [
  { label: "Notification Settings", icon: Bell },
  { label: "System Preferences", icon: Gear },
  { label: "Manage Routes & Schedules", icon: CircleHelp, to: "/admin/schedules" },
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
  const { user: authUser } = useAuth();
  const user = authUser || (USE_SAMPLE ? demoAdmin : null);
  const toast = useToast();
  return (
    <AppScreen title="Settings" center>
      <div className="flex items-center gap-4">
        <Initials text={(user?.first_name?.[0] || "A").toUpperCase()} className="size-[76px] text-2xl" />
        <div className="flex-1">
          <p className="text-[16px] font-medium text-primary">{FullName(user || {})}</p>
          <p className="text-[9px] text-ink-soft">{user?.email || "No email on this account"}</p>
          <p className="text-[9px] text-ink-soft">{user?.university_name || "No university linked"} · {user?.role ? humanize(user.role) : "Admin"}</p>
          <button type="button" onClick={() => toast.info("Editing the profile needs a profile update endpoint, which this backend does not have yet.")} className="mt-2 flex h-8 w-full items-center justify-center gap-2 rounded-[10px] border border-[#5ccf84] bg-[#e3f5ea] text-[10px] font-medium text-ink"><Pencil className="size-3.5" /> Edit profile</button>
        </div>
      </div>
      <ul className="mt-3 divide-y divide-black/10">
        {settingsRows.map(({ label, icon: Icon, to }) => (
          <li key={label}>
            {to ? (
              <Link to={to} className="flex w-full items-center gap-4 py-4 text-left text-[11px] text-ink">
                <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" /> <span className="flex-1">{label}</span> <ChevronRight className="size-3 text-ink-soft" aria-hidden="true" />
              </Link>
            ) : (
              <button type="button" onClick={() => toast.info(`${label} is not available on this backend yet.`)} className="flex w-full items-center gap-4 py-4 text-left text-[11px] text-ink">
                <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" /> <span className="flex-1">{label}</span> <ChevronRight className="size-3 text-ink-soft" aria-hidden="true" />
              </button>
            )}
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
    { to: "/admin/schedules", label: "Routes & Schedules", icon: CalendarDays },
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

// ---------- Live tracking ----------
export function LiveTracking() {
  const t = USE_SAMPLE ? trackingSample : null;
  return (
    <AppScreen title="Live Tracking" center flush>
      {!t ? (
        <div className="px-[29px] pt-4">
          <EmptyState title="Live tracking isn't available" message="This backend has no shuttle-location endpoint, so there is no live position to show. The contract marked tracking as optional and it was never implemented." />
        </div>
      ) : (
        <div className="relative h-[calc(100dvh-132px-73px)]">
          <MapPreview eta={t.eta} className="absolute inset-x-0 top-0 h-[62%]" />
          <span className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-[#2a9d5c] px-3 py-1 text-[11px] font-medium text-white"><span className="size-1.5 rounded-full bg-white" /> Live</span>
          <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-white px-5 pb-4 pt-3 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
            <span className="mx-auto mb-3 block h-1 w-10 rounded-full bg-black/15" aria-hidden="true" />
            <div className="flex items-center gap-3">
              <BusThumb className="size-[68px] rounded-full" />
              <div>
                <p className="text-[14px] font-medium text-ink">{t.shuttle}</p>
                <p className="flex items-center gap-1 text-[9px] text-[#2a9d5c]"><span className="size-1.5 rounded-full bg-[#2a9d5c]" /> {t.status}</p>
                <p className="mt-1 text-[10px] text-ink">Next Stop</p>
                <p className="text-[10px] text-ink-soft">{t.nextStop}</p>
              </div>
            </div>
            <Link to="/admin/shuttles" className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-primary text-[11px] font-semibold text-white">View Route Details <ArrowRight className="size-4" aria-hidden="true" /></Link>
          </div>
        </div>
      )}
    </AppScreen>
  );
}
