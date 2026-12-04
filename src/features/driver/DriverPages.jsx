import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight, Bell, CalendarDays, Car, ChevronRight, CircleHelp, Clock, Headset, Info, Lock, LogOut, MapPin,
  MessageSquare, Phone, Play, CheckCircle2, Settings as Gear, UserRound, Users,
} from "lucide-react";
import { AppScreen, Initials, Pill, Toggle, cardClass } from "../../components/mobile";
import { cn, EmptyState, ErrorState, LoadingState, useToast } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { driverHomeSample, driverProfileSample, driverScheduleSample, driverTripSample, driverTripsSample, liveTripSample, USE_SAMPLE } from "../../data/sample";
import { useAssignments, useChangeTripStatus, useRoute, useTrip, useTrips } from "../../hooks/api";
import { addDays, dayLabel, formatDateTime, formatTime, humanize, isSameDay, startOfDay } from "../../lib/format";
import { MapPreview } from "../../components/MapPreview";
import { BrandImage } from "../auth/AuthParts";

// Small round segmented control used by My Trips and Schedule.
function Segmented({ options, value, onChange }) {
  return (
    <div role="tablist" className="flex rounded-full bg-surface p-1">
      {options.map((o) => (
        <button key={o} type="button" role="tab" aria-selected={value === o} onClick={() => onChange(o)} className={cn("h-8 flex-1 rounded-full text-[10px]", value === o ? "bg-primary text-white" : "text-ink")}>{o}</button>
      ))}
    </div>
  );
}

const tripTone = { COMPLETED: "green", SCHEDULED: "yellow", BOARDING: "yellow", IN_PROGRESS: "blue", CANCELLED: "grey", Completed: "green", Upcoming: "yellow", Cancelled: "grey" };

// ---------- Driver home (Figma 215:695) ----------
export function DriverHome() {
  const { user } = useAuth();
  const tripsQ = useTrips(!USE_SAMPLE);
  const assignmentsQ = useAssignments(!USE_SAMPLE && Boolean(user));
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const today = new Date().toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" });

  const trips = USE_SAMPLE ? [] : tripsQ.data || [];
  const todays = trips
    .filter((t) => isSameDay(t.departure_time))
    .sort((a, b) => new Date(a.departure_time) - new Date(b.departure_time));
  const current = todays.find((t) => ["BOARDING", "IN_PROGRESS"].includes(t.status)) || todays.find((t) => t.status === "SCHEDULED");
  const assignment = (assignmentsQ.data || []).find((a) => a.status === "ACTIVE");
  const loading = !USE_SAMPLE && tripsQ.isPending;
  const failed = !USE_SAMPLE && tripsQ.isError;

  const d = USE_SAMPLE
    ? driverHomeSample
    : {
        name: [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.username || "Driver",
        vehicle: assignment?.vehicle_registration || "No vehicle assigned",
        capacity: null,
        next: current && {
          id: current.id,
          route: current.route_name,
          departs: formatTime(current.departure_time),
          arrives: formatTime(current.arrival_time),
          seats: `${current.available_seats} seats left`,
          status: current.status,
        },
        later: todays
          .filter((t) => t.id !== current?.id)
          .map((t) => ({ id: t.id, route: t.route_name, departs: formatTime(t.departure_time), seats: `${t.available_seats} seats left`, status: t.status })),
      };

  const initials = (d?.name || "D").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-dvh bg-[#073538]">
      <header className="text-white">
        <div className="mx-auto w-full max-w-[440px] px-[26px] pb-6 pt-[70px]">
          <div className="flex items-center gap-3">
            <span className="grid size-[58px] shrink-0 place-items-center rounded-full bg-[#e3f1ee] text-xl font-medium text-ink">{initials}</span>
            <div className="min-w-0">
              <p className="text-[12px]">{greeting}</p>
              <p className="truncate text-[22px] font-bold leading-7">{d?.name}</p>
              <p className="text-[11px]">{today}</p>
            </div>
          </div>
        </div>
      </header>
      <div className="min-h-[calc(100dvh-170px)] rounded-t-[20px] bg-white pb-[100px] pt-5">
        <div className="mx-auto w-full max-w-[440px] px-[26px]">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-[#dff1ea] text-primary"><Car className="size-6" aria-hidden="true" /></span>
            <h2 className="text-[18px] font-medium text-ink">Today's trip</h2>
          </div>

          <div className="mt-3">
            {loading ? (
              <LoadingState label="Loading today's trips" />
            ) : failed ? (
              <ErrorState error={tripsQ.error} onRetry={tripsQ.refetch} title="Couldn't load today's trips" />
            ) : !d?.next ? (
              <EmptyState title="No trip today" message="Your transport admin has not assigned a trip for today." />
            ) : (
              <div className={cn(cardClass, "p-4")}>
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink">{d.next.route}</p>
                  <Pill tone={tripTone[d.next.status] || "grey"} className="text-[8px]">
                    {USE_SAMPLE ? d.next.status : humanize(d.next.status)}
                  </Pill>
                </div>
                <div className="mt-2 flex items-center gap-4 text-[11px] text-ink-soft">
                  <span className="flex items-center gap-1.5"><Clock className="size-3.5" aria-hidden="true" /> {d.next.departs} – {d.next.arrives}</span>
                  <span className="flex items-center gap-1.5"><Users className="size-3.5" aria-hidden="true" /> {d.next.seats}</span>
                </div>
                <Link to={`/driver/trips/${d.next.id}`} className="mt-3 flex h-10 items-center justify-center gap-2 rounded-[10px] bg-primary text-[12px] font-semibold text-white">
                  <Play className="size-4" aria-hidden="true" /> Open trip
                </Link>
              </div>
            )}
          </div>

          {d?.later?.length > 0 && (
            <>
              <div className="mb-2 mt-5 flex items-center justify-between">
                <h2 className="text-[13px] font-bold text-ink">Later today</h2>
                <Link to="/driver/trips" className="text-[11px] font-medium text-primary">See all</Link>
              </div>
              <div className="flex flex-col gap-2">
                {d.later.slice(0, 3).map((t) => (
                  <Link key={t.id} to={`/driver/trips/${t.id}`} className={cn(cardClass, "flex items-center gap-3 px-3 py-2.5")}>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-medium text-ink">{t.route}</p>
                      <p className="text-[9px] text-ink-soft">{t.departs} · {t.seats}</p>
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-ink-soft" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </>
          )}

          <div className="mb-2 mt-5 flex items-center justify-between">
            <h2 className="text-[13px] font-bold text-ink">Vehicle</h2>
            <Link to="/driver/profile" className="text-[11px] font-medium text-primary">Profile</Link>
          </div>
          <div className="flex items-center gap-3 rounded-[10px] bg-[#e6f4ee] p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-primary"><Car className="size-5" aria-hidden="true" /></span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-ink">{d?.vehicle || "No vehicle assigned"}</p>
              <p className="text-[9px] text-ink-soft">Assigned by your transport admin</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {[
              { to: "/driver/trips", label: "My Trips", icon: MapPin },
              { to: "/driver/schedule", label: "Schedule", icon: CalendarDays },
              { to: "/driver/live", label: "Live Trip", icon: Play },
              { to: "/driver/support", label: "Support", icon: Headset },
            ].map(({ to, label, icon: Icon }) => (
              <Link key={label} to={to} className="flex h-12 items-center gap-2 rounded-lg bg-[#e6f4ee] px-3 text-[11px] text-ink">
                <span className="grid size-7 place-items-center rounded-md bg-white/70 text-primary"><Icon className="size-4" aria-hidden="true" /></span>
                <span className="flex-1">{label}</span>
                <ChevronRight className="size-3 text-ink-soft" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Trip details (Figma 210:397) ----------
const STATUS_STEP = { SCHEDULED: "BOARDING", BOARDING: "IN_PROGRESS", IN_PROGRESS: "COMPLETED" };
const STEP_LABEL = { SCHEDULED: "Start boarding", BOARDING: "Start trip", IN_PROGRESS: "Complete trip" };

export function TripDetails() {
  const { tripId } = useParams();
  const toast = useToast();
  const [sampleStatus, setSampleStatus] = useState(driverTripSample.status);
  const tripQ = useTrip(USE_SAMPLE ? null : tripId);
  const trip = USE_SAMPLE ? driverTripSample : tripQ.data;
  const routeQ = useRoute(USE_SAMPLE ? null : trip?.route_id);
  const changeStatus = useChangeTripStatus();

  if (!USE_SAMPLE && tripQ.isPending) {
    return (
      <AppScreen title="Trip details">
        <LoadingState label="Loading the trip" />
      </AppScreen>
    );
  }
  if (!USE_SAMPLE && tripQ.isError) {
    return (
      <AppScreen title="Trip details">
        <ErrorState error={tripQ.error} onRetry={tripQ.refetch} title="Couldn't load this trip" />
      </AppScreen>
    );
  }
  if (!trip) {
    return (
      <AppScreen title="Trip details">
        <EmptyState title="Trip not found" message="It may have been removed. Go back to My Trips." />
      </AppScreen>
    );
  }

  const view = USE_SAMPLE
    ? { ...trip, status: sampleStatus }
    : {
        id: trip.id,
        route: trip.route_name,
        status: trip.status,
        departs: formatDateTime(trip.departure_time),
        arrives: formatTime(trip.arrival_time),
        vehicle: trip.vehicle_registration,
        driver: trip.driver_username,
        seats: `${trip.available_seats} seats left`,
        stops: [...(routeQ.data?.stops || [])]
          .sort((a, b) => a.sequence - b.sequence)
          .map((s) => ({ id: s.id, name: s.name, sequence: s.sequence })),
      };

  const next = STATUS_STEP[view.status];
  const done = ["COMPLETED", "CANCELLED"].includes(view.status);

  function advance() {
    if (USE_SAMPLE) {
      // Demo: move the trip on screen so the flow is visible, but save nothing.
      setSampleStatus(next);
      toast.success(`Trip marked ${humanize(next).toLowerCase()} (demo — not saved).`);
      return;
    }
    changeStatus.mutate(
      { id: view.id, status: next },
      {
        onSuccess: () => toast.success(`Trip marked ${humanize(next).toLowerCase()}.`),
        onError: (error) => toast.error(error.message || "The backend rejected the status change."),
      }
    );
  }

  return (
    <AppScreen title="Trip details">
      <div className={cn(cardClass, "overflow-hidden")}>
        <div className="bg-[#f2f2f7] px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 flex-1 truncate text-[13px] font-bold text-ink">{view.route}</p>
            <Pill tone={tripTone[view.status] || "grey"} className="text-[8px]">
              {humanize(view.status)}
            </Pill>
          </div>
          <p className="mt-1 text-[10px] text-ink-soft">{view.departs} → {view.arrives}</p>
        </div>
        <div className="divide-y divide-black/5 px-4">
          {[
            { icon: Car, label: "Shuttle", value: view.vehicle },
            { icon: UserRound, label: "Driver", value: view.driver },
            { icon: Users, label: "Seats", value: view.seats },
          ].map(({ icon: Icon, label: text, value: v }) => (
            <div key={text} className="flex items-center gap-3 py-2.5">
              <Icon className="size-4 shrink-0 text-ink-soft" aria-hidden="true" />
              <span className="w-20 text-[10px] text-ink-soft">{text}</span>
              <span className="min-w-0 flex-1 truncate text-right text-[11px] font-medium text-ink">{v || "—"}</span>
            </div>
          ))}
        </div>
      </div>

      <h2 className="mb-2 mt-5 text-[13px] font-bold text-ink">Stops</h2>
      {view.stops?.length ? (
        <ol className="relative ml-1 border-l border-dashed border-black/20 pl-5">
          {view.stops.map((s) => (
            <li key={s.id} className="relative pb-3 last:pb-0">
              <span className="absolute -left-[29px] grid size-5 place-items-center rounded-full bg-primary text-[9px] font-bold text-white">{s.sequence}</span>
              <p className="text-[11px] text-ink">{s.name}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="rounded-[10px] bg-surface px-3 py-3 text-[10px] text-ink-soft">No stops were returned for this route.</p>
      )}

      {next ? (
        <button
          type="button"
          onClick={advance}
          disabled={changeStatus.isPending}
          className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-primary text-[12px] font-semibold text-white disabled:opacity-60"
        >
          <CheckCircle2 className="size-4" aria-hidden="true" /> {changeStatus.isPending ? "Saving..." : STEP_LABEL[view.status]}
        </button>
      ) : (
        <p className="mt-5 rounded-[10px] bg-surface px-3 py-3 text-center text-[10px] text-ink-soft">
          {done ? "This trip is finished." : "No status change is available for this trip."}
        </p>
      )}

      <Link to="/driver/live" className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-primary/40 text-[11px] font-medium text-ink">
        Open live trip <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </AppScreen>
  );
}


// ---------- My trips ----------
export function DriverTrips() {
  const [tab, setTab] = useState("Today");
  const tripsQ = useTrips(!USE_SAMPLE);

  if (!USE_SAMPLE && tripsQ.isPending) return <AppScreen title="My Trips" center><LoadingState label="Loading your trips" /></AppScreen>;
  if (!USE_SAMPLE && tripsQ.isError) return <AppScreen title="My Trips" center><ErrorState error={tripsQ.error} onRetry={tripsQ.refetch} title="Couldn't load your trips" /></AppScreen>;

  const rows = USE_SAMPLE
    ? driverTripsSample
    : (tripsQ.data || []).map((t) => ({
        id: t.id,
        status: t.status,
        route: t.route_name,
        when: `${dayLabel(t.departure_time)} · ${formatTime(t.departure_time)} – ${formatTime(t.arrival_time)}`,
        seats: `${t.available_seats} seats left`,
        departure: t.departure_time,
      }));

  const shown = rows.filter((t) => {
    if (USE_SAMPLE) return tab === "Cancelled" ? t.status === "Cancelled" : tab === "History" ? t.status === "Completed" : true;
    if (tab === "Cancelled") return t.status === "CANCELLED";
    if (tab === "History") return t.status === "COMPLETED";
    return isSameDay(t.departure);
  });

  return (
    <AppScreen title="My Trips" center>
      <Segmented options={["Today", "History", "Cancelled"]} value={tab} onChange={setTab} />
      <div className="mt-4 flex flex-col gap-3">
        {shown.length === 0 && (
          <EmptyState title="No trips here" message={tab === "Today" ? "You have no trip scheduled for today." : "Nothing to show for this tab yet."} />
        )}
        {shown.map((t) => (
          <Link key={t.id} to={`/driver/trips/${t.id}`} className={cn(cardClass, "flex items-center gap-2 p-3")}>
            <div className="flex-1 text-[9px] text-ink-soft">
              <Pill tone={tripTone[t.status]} className="text-[8px]">{USE_SAMPLE ? t.status : humanize(t.status)}</Pill>
              <p className="mt-1 text-[10px] font-medium text-ink">{t.route}</p>
              <p className="mt-1 flex items-center gap-1.5"><Clock className="size-3" aria-hidden="true" /> {t.when}</p>
              <p className="mt-0.5 flex items-center gap-1.5"><Users className="size-3" aria-hidden="true" /> {USE_SAMPLE ? t.pax : t.seats}</p>
            </div>
            <ChevronRight className="size-4 text-ink-soft" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </AppScreen>
  );
}

// ---------- Schedule ----------
export function DriverSchedule() {
  const [tab, setTab] = useState("Today");
  const tripsQ = useTrips(!USE_SAMPLE);

  if (!USE_SAMPLE && tripsQ.isPending) return <AppScreen title="Schedule" center><LoadingState label="Loading your schedule" /></AppScreen>;
  if (!USE_SAMPLE && tripsQ.isError) return <AppScreen title="Schedule" center><ErrorState error={tripsQ.error} onRetry={tripsQ.refetch} title="Couldn't load your schedule" /></AppScreen>;

  const today = startOfDay();
  const weekEnd = addDays(today, 7);
  const nextWeekEnd = addDays(today, 14);

  const groups = USE_SAMPLE
    ? [{ day: "Today", items: driverScheduleSample }]
    : (tripsQ.data || [])
        .filter((t) => {
          const d = new Date(t.departure_time);
          if (tab === "Today") return isSameDay(d, today);
          if (tab === "This week") return d >= today && d < weekEnd;
          return d >= weekEnd && d < nextWeekEnd;
        })
        .sort((a, b) => new Date(a.departure_time) - new Date(b.departure_time))
        .reduce((acc, t) => {
          const day = dayLabel(t.departure_time);
          const group = acc.find((g) => g.day === day);
          const item = {
            time: formatTime(t.departure_time),
            route: t.route_name,
            seats: t.available_seats,
            current: ["BOARDING", "IN_PROGRESS"].includes(t.status),
          };
          if (group) group.items.push(item);
          else acc.push({ day, items: [item] });
          return acc;
        }, []);

  const isEmpty = groups.every((g) => g.items.length === 0);

  return (
    <AppScreen title="Schedule" center>
      <Segmented options={["Today", "This week", "Next week"]} value={tab} onChange={setTab} />
      <div className="mt-4 flex flex-col gap-4">
        {isEmpty && <EmptyState title="No trips scheduled" message="Your assigned trips will appear here." />}
        {groups.map((g) => (
          <div key={g.day}>
            {!USE_SAMPLE && <p className="mb-2 text-[10px] font-semibold text-ink-soft">{g.day}</p>}
            <div className="flex flex-col gap-3">
              {g.items.map((r) => (
                <div key={`${g.day}-${r.time}-${r.route}`} className="flex items-center gap-3">
                  <p className="w-[64px] text-[12px] font-medium text-ink">{r.time}</p>
                  <div className={cn(cardClass, "flex-1 px-3 py-2", r.current && "border-l-4 border-l-[#2a9d5c] bg-[#e4f3ea]")}>
                    <p className="text-[9px] font-medium text-ink">{r.route}</p>
                    <p className="text-[8px] text-ink-soft">({r.seats} seats)</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {!isEmpty && (
        <p className="mt-6 flex items-center gap-3 rounded-lg bg-primary-soft px-3 py-3 text-[10px] text-ink">
          <Info className="size-5 shrink-0 text-primary" aria-hidden="true" />
          Be at your pickup point 5 minutes before departure.
        </p>
      )}
    </AppScreen>
  );
}

// ---------- Profile & settings ----------
export function DriverProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const assignmentsQ = useAssignments(!USE_SAMPLE && Boolean(user));

  const activeAssignment = (assignmentsQ.data || []).find((a) => a.status === "ACTIVE");
  const p = USE_SAMPLE
    ? driverProfileSample
    : user && {
        name: [user.first_name, user.last_name].filter(Boolean).join(" ") || user.username,
        driverId: `#${user.id}`,
        vehicle: activeAssignment ? activeAssignment.vehicle_registration : "No vehicle assigned",
      };

  const rows = p && [
    { label: "Personal Information", sub: user?.phone_number || undefined, icon: UserRound },
    { label: "Vehicle Information", sub: p.vehicle, icon: Car },
    { label: "Availability", icon: Clock, toggle: true },
    { label: "Change Password", icon: Lock },
    { label: "Notifications", icon: Bell },
    { label: "Help & Support", icon: CircleHelp, to: "/driver/support" },
  ];

  return (
    <AppScreen title="Profile & Settings" center right={<Gear className="size-4" aria-hidden="true" />}>
      {!p ? (
        <EmptyState title="Sign in to see your profile" message="Your driver details come from the backend after login." />
      ) : (
        <>
          <div className="flex items-center gap-3 rounded-[10px] border border-black/10 bg-white p-3 shadow-sm">
            <Initials text={p.name.split(" ").map((w) => w[0]).join("")} className="size-14 text-lg" />
            <div>
              <p className="text-[13px] font-medium text-ink">{p.name}</p>
              <p className="text-[8px] text-ink-soft">Driver ID: {p.driverId}</p>
              <Pill className="mt-1 text-[8px]">{user?.role ? humanize(user.role) : "Driver"}</Pill>
            </div>
          </div>
          <ul className="mt-3 divide-y divide-black/10 rounded-[10px] border border-black/10">
            {rows.map(({ label, sub, icon: Icon, toggle, to }) => {
              const inner = (
                <>
                  <Icon className="size-4 shrink-0 text-ink" strokeWidth={1.6} aria-hidden="true" />
                  <span className="flex-1"><span className="block text-[10px] text-ink">{label}</span>{sub && <span className="block text-[8px] text-ink-soft">{sub}</span>}</span>
                  {toggle ? <Toggle checked={false} onChange={() => toast.info("Availability is managed by your transport admin on this backend.")} label="Available for trips" /> : <ChevronRight className="size-3 text-ink-soft" aria-hidden="true" />}
                </>
              );
              return (
                <li key={label} className="px-3 py-3.5">
                  {to ? <Link to={to} className="flex items-center gap-3">{inner}</Link> : toggle ? <div className="flex items-center gap-3">{inner}</div> : <button type="button" onClick={() => toast.info(`${label} is not available on this backend yet.`)} className="flex w-full items-center gap-3 text-left">{inner}</button>}
                </li>
              );
            })}
          </ul>
          <button type="button" onClick={async () => { await logout(); navigate("/driver/login", { replace: true }); }} className="mx-auto mt-5 flex items-center gap-2 text-[10px] font-semibold text-[#e53935]"><LogOut className="size-4" aria-hidden="true" /> Log Out</button>
        </>
      )}
    </AppScreen>
  );
}

// ---------- Support ----------
export function Support() {
  const toast = useToast();
  return (
    <main className="flex min-h-dvh flex-col bg-white pb-[90px]">
      <h1 className="pt-12 text-center text-[11px] font-medium text-ink">Support</h1>
      <div className="mx-auto w-full max-w-[440px] px-6">
        <div className="mt-3 flex justify-center">
          <BrandImage src="/images/support.png" className="h-[140px] object-contain" fallback={<span className="grid size-24 place-items-center rounded-full bg-primary-soft text-primary"><Headset className="size-12" aria-hidden="true" /></span>} />
        </div>
        <h2 className="mt-3 text-center text-[18px] font-medium text-ink">Need Help?</h2>
        <p className="mt-1 text-center text-[9px] text-ink">Our support team is here to assist you.</p>
        <button type="button" onClick={() => toast.info("Chat support is not connected yet.")} className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary text-[9px] font-medium text-white"><MessageSquare className="size-4" aria-hidden="true" /> Chat with Support</button>
        <button type="button" onClick={() => toast.info("Call support is not connected yet.")} className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-md border border-primary text-[9px] font-medium text-ink"><Phone className="size-4" aria-hidden="true" /> Call Support</button>
        <div className="mt-6 flex items-center justify-between border-b border-black/10 pb-3">
          <div><p className="text-[11px] font-bold text-ink">FAQs</p><p className="text-[8px] text-ink-soft">View common questions</p></div>
          <ChevronRight className="size-4 text-ink-soft" aria-hidden="true" />
        </div>
      </div>
      <BrandImage src="/images/support-driver.png" className="mx-auto mt-auto max-h-[260px] w-full max-w-[440px] object-cover" />
    </main>
  );
}

// ---------- Live trip ----------
const NEXT_STATUS = { SCHEDULED: "BOARDING", BOARDING: "IN_PROGRESS", IN_PROGRESS: "COMPLETED" };
const ACTION_LABEL = { SCHEDULED: "Start Boarding", BOARDING: "Start Trip", IN_PROGRESS: "Complete Trip" };
const STATUS_WORD = { SCHEDULED: "Scheduled", BOARDING: "Boarding", IN_PROGRESS: "Trip in progress", COMPLETED: "Trip completed", CANCELLED: "Trip cancelled" };

export function LiveTrip() {
  const toast = useToast();
  const [sampleStatus, setSampleStatus] = useState("BOARDING");
  const tripsQ = useTrips(!USE_SAMPLE);
  const changeStatus = useChangeTripStatus();

  if (!USE_SAMPLE && tripsQ.isPending) return <AppScreen title="Live Trip" center flush><div className="px-[29px] pt-4"><LoadingState label="Loading your trip" /></div></AppScreen>;
  if (!USE_SAMPLE && tripsQ.isError) return <AppScreen title="Live Trip" center flush><div className="px-[29px] pt-4"><ErrorState error={tripsQ.error} onRetry={tripsQ.refetch} title="Couldn't load your trip" /></div></AppScreen>;

  const trips = USE_SAMPLE ? [] : tripsQ.data || [];
  const active = trips.find((t) => ["IN_PROGRESS", "BOARDING"].includes(t.status)) || trips.find((t) => t.status === "SCHEDULED");
  const t = USE_SAMPLE ? liveTripSample : active && {
    route: active.route_name,
    minutes: null,
    stop: active.vehicle_registration,
    status: active.status,
    departure: active.departure_time,
  };
  const status = USE_SAMPLE ? sampleStatus : active?.status;
  const nextStatus = status ? NEXT_STATUS[status] : null;

  function advance() {
    if (USE_SAMPLE) {
      // Demo: move the trip on screen so the flow is visible, but save nothing.
      if (!nextStatus) return;
      setSampleStatus(nextStatus);
      toast.success(`Trip marked ${humanize(nextStatus).toLowerCase()} (demo — not saved).`);
      return;
    }
    if (!active || !nextStatus) return;
    changeStatus.mutate(
      { id: active.id, status: nextStatus },
      {
        onSuccess: () => toast.success(`Trip marked ${humanize(nextStatus).toLowerCase()}.`),
        onError: (error) => toast.error(error.message || "The backend rejected the status change."),
      }
    );
  }

  return (
    <AppScreen title="Live Trip" center flush>
      {!t ? (
        <div className="px-[29px] pt-4"><EmptyState title="No trip assigned" message="Your next scheduled trip will appear here once an admin assigns it." /></div>
      ) : (
        <div className="relative h-[calc(100dvh-132px-73px)]">
          <MapPreview className="absolute inset-0" />
          <p className="absolute inset-x-4 top-3 rounded-md bg-white/90 px-3 py-1.5 text-center text-[8px] text-ink-soft">Live GPS location is not provided by this backend.</p>
          <div className="absolute inset-x-4 bottom-4 rounded-xl bg-white p-3 shadow-lg">
            <div className="flex items-center gap-3 rounded-lg bg-[#eef4f2] p-2.5">
              <span className="grid size-9 place-items-center rounded-full bg-[#dcefe8] text-primary"><Car className="size-5" aria-hidden="true" /></span>
              <div>
                <p className="text-[10px] font-medium text-ink">{USE_SAMPLE ? STATUS_WORD[status] : `${humanize(t.status)} · ${t.route}`}</p>
                <p className="text-[8px] text-ink-soft">{USE_SAMPLE ? `Arriving at ${t.stop} in ~ ${t.minutes} mins` : `${t.stop}${t.departure ? ` · departs ${formatTime(t.departure)}` : ""}`}</p>
              </div>
            </div>
            {nextStatus ? (
              <button type="button" onClick={advance} disabled={changeStatus.isPending} className="mt-3 h-10 w-full rounded-md bg-primary text-[10px] font-semibold text-white disabled:opacity-60">
                {changeStatus.isPending ? "Saving..." : ACTION_LABEL[status]}
              </button>
            ) : (
              <p className="mt-3 rounded-md bg-surface px-3 py-2 text-center text-[9px] text-ink-soft">This trip is finished. Nothing left to do.</p>
            )}
          </div>
        </div>
      )}
    </AppScreen>
  );
}
