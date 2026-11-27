import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Car, ChevronRight, CircleHelp, Clock, Headset, Info, Lock, LogOut, MessageSquare, Phone, Settings as Gear, UserRound, Users } from "lucide-react";
import { AppScreen, Initials, NotConnected, Pill, Toggle, cardClass } from "../../components/mobile";
import { cn, useToast } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { driverProfileSample, driverScheduleSample, driverTripsSample, USE_SAMPLE } from "../../data/sample";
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

// ---------- My trips ----------
const tripTone = { Completed: "green", Upcoming: "yellow", Cancelled: "grey" };
export function DriverTrips() {
  const [tab, setTab] = useState("Today");
  const rows = USE_SAMPLE ? driverTripsSample : null; // TODO(api): GET /driver/trips/ (assigned trips only)
  const shown = rows?.filter((t) => (tab === "Cancelled" ? t.status === "Cancelled" : tab === "History" ? t.status === "Completed" : true));
  return (
    <AppScreen title="My Trips" center>
      <Segmented options={["Today", "History", "Cancelled"]} value={tab} onChange={setTab} />
      <div className="mt-4 flex flex-col gap-3">
        {!shown && <NotConnected what="Your trips" />}
        {shown?.map((t) => (
          <Link key={t.id} to={`/driver/trips/${t.id}`} className={cn(cardClass, "flex items-center gap-2 p-3")}>
            <div className="flex-1 text-[9px] text-ink-soft">
              <Pill tone={tripTone[t.status]} className="text-[8px]">{t.status}</Pill>
              <p className="mt-1 text-[10px] font-medium text-ink">{t.route}</p>
              <p className="mt-1 flex items-center gap-1.5"><Clock className="size-3" aria-hidden="true" /> {t.when}</p>
              <p className="mt-0.5 flex items-center gap-1.5"><Users className="size-3" aria-hidden="true" /> {t.pax}</p>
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
  const rows = USE_SAMPLE ? driverScheduleSample : null; // TODO(api): trips grouped by day
  return (
    <AppScreen title="Schedule" center>
      <Segmented options={["Today", "This week", "Next week"]} value={tab} onChange={setTab} />
      <div className="mt-4 flex flex-col gap-3">
        {!rows && <NotConnected what="Your schedule" />}
        {rows?.map((r) => (
          <div key={r.time} className="flex items-center gap-3">
            <p className="w-[64px] text-[12px] font-medium text-ink">{r.time}</p>
            <div className={cn(cardClass, "flex-1 px-3 py-2", r.current && "border-l-4 border-l-[#2a9d5c] bg-[#e4f3ea]")}>
              <p className="text-[9px] font-medium text-ink">{r.route}</p>
              <p className="text-[8px] text-ink-soft">({r.seats} seats)</p>
            </div>
          </div>
        ))}
      </div>
      {rows && (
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
  const { logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [available, setAvailable] = useState(true);
  const p = USE_SAMPLE ? driverProfileSample : null; // TODO(api): GET /driver/profile/
  const rows = p && [
    { label: "Personal Information", icon: UserRound },
    { label: "Vehicle Information", sub: p.vehicle, icon: Car },
    { label: "Update Availability", icon: Clock, toggle: true },
    { label: "Change Password", icon: Lock },
    { label: "Notifications", icon: Bell },
    { label: "Help & Support", icon: CircleHelp, to: "/driver/support" },
  ];
  return (
    <AppScreen title="Profile & Settings" center right={<Gear className="size-4" aria-hidden="true" />}>
      {!p ? (
        <NotConnected what="Your profile" />
      ) : (
        <>
          <div className="flex items-center gap-3 rounded-[10px] border border-black/10 bg-white p-3 shadow-sm">
            <Initials text={p.name.split(" ").map((w) => w[0]).join("")} className="size-14 text-lg" />
            <div>
              <p className="text-[13px] font-medium text-ink">{p.name}</p>
              <p className="text-[8px] text-ink-soft">Driver ID: {p.driverId}</p>
              <Pill className="mt-1 text-[8px]">Active</Pill>
            </div>
          </div>
          <ul className="mt-3 divide-y divide-black/10 rounded-[10px] border border-black/10">
            {rows.map(({ label, sub, icon: Icon, toggle, to }) => {
              const inner = (
                <>
                  <Icon className="size-4 shrink-0 text-ink" strokeWidth={1.6} aria-hidden="true" />
                  <span className="flex-1"><span className="block text-[10px] text-ink">{label}</span>{sub && <span className="block text-[8px] text-ink-soft">{sub}</span>}</span>
                  {toggle ? <Toggle checked={available} onChange={setAvailable} label="Available for trips" /> : <ChevronRight className="size-3 text-ink-soft" aria-hidden="true" />}
                </>
              );
              return (
                <li key={label} className="px-3 py-3.5">
                  {to ? <Link to={to} className="flex items-center gap-3">{inner}</Link> : toggle ? <div className="flex items-center gap-3">{inner}</div> : <button type="button" onClick={() => toast.info(`${label} is not built yet.`)} className="flex w-full items-center gap-3 text-left">{inner}</button>}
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
