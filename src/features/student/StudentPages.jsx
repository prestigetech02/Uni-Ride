import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import QRCode from "react-qr-code";
import {
  ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, ChevronRight, Clock, Copy, CreditCard, Download, Info, Landmark,
  LogOut, MapPin, Search, Share2, ShieldCheck, Smartphone, Ticket, UserRound, Users, Wallet, X, BusFront, ClipboardCheck,
} from "lucide-react";
import { AppScreen, Initials, NotConnected, Pill, SegmentTabs, cardClass } from "../../components/mobile";
import { cn, EmptyState, ErrorState, LoadingState, Modal, useToast } from "../../components/ui";
import {
  confirmRideSample, demoStudent, routeDetailsSample, routesSample, studentBookingsSample,
  studentHomeSample, ticketSample, trackingSample, USE_SAMPLE,
} from "../../data/sample";
import { useAuth } from "../../context/AuthContext";
import { useBookings, useRoute, useRoutes, useTickets, useTrips } from "../../hooks/api";
import { formatDateTime, formatTime, humanize } from "../../lib/format";
import { MapPreview } from "../../components/MapPreview";
import { Bell, History, Route as RouteIcon } from "lucide-react";
import { AuthBackdrop, AuthScreen, Logo } from "../auth/AuthParts";

const label = "text-[12px] leading-4 tracking-[0.4px] text-[rgba(3,55,58,0.5)]";
const value = "text-[16px] font-medium leading-6 tracking-[0.5px] text-ink";
const routeColors = ["#056369", "#f4b400", "#004cff", "#ff0004", "#7a3bb5", "#2e7d5b"];

// A booking status is an enum, never a label. Map it to the existing pill tones.
const bookingTone = { CONFIRMED: "green", COMPLETED: "blue", CANCELLED: "red", NO_SHOW: "grey" };
const tripTone = { SCHEDULED: "yellow", BOARDING: "yellow", IN_PROGRESS: "blue", COMPLETED: "green", CANCELLED: "grey" };

// The backend gives one "A → B" string per route. Split it for the two-column layout.
function splitRoute(name = "") {
  const parts = name.split(/\s*(?:→|->|—)\s*/).filter(Boolean);
  return parts.length > 1 ? [parts[0], parts.slice(1).join(" → ")] : [name || "—", ""];
}

// Shown when the backend has no endpoint for a feature. Better than an empty screen.
function Unavailable({ title, message }) {
  return <EmptyState title={title} message={message} />;
}

function UniversityNotice() {
  const { user } = useAuth();
  if (USE_SAMPLE) return null;
  if (user?.university) return null;
  return (
    <div className="mt-4 rounded-[10px] border border-[#f4b400]/40 bg-[#fff8d6] px-3 py-2 text-[10px] leading-4 text-ink">
      Your account is not linked to a university yet, so routes and trips may be empty. Ask your transport admin to set it on your account.
    </div>
  );
}

function nextTrip(trips = []) {
  const now = Date.now();
  return trips
    .filter((t) => ["SCHEDULED", "BOARDING"].includes(t.status) && new Date(t.departure_time).getTime() >= now)
    .sort((a, b) => new Date(a.departure_time) - new Date(b.departure_time))[0];
}

// API Route -> the shape the Figma card expects.
function toRouteRow(route, index, trips) {
  const stops = [...(route.stops || [])].sort((a, b) => a.sequence - b.sequence);
  const from = stops[0]?.name || route.name;
  const to = stops.length > 1 ? stops[stops.length - 1].name : route.university_name || "—";
  const next = nextTrip(trips.filter((t) => t.route_id === route.id));
  return {
    id: route.id,
    badge: route.code || `Route ${index + 1}`,
    color: routeColors[index % routeColors.length],
    from,
    to,
    departs: next ? formatTime(next.departure_time) : "—",
    arrives: next ? formatTime(next.arrival_time) : "—",
    status: route.status,
    name: route.name,
  };
}

// ---------- Routes & schedule (measured from Figma frame 178:477) ----------
export function RoutesSchedule() {
  const [filter, setFilter] = useState("All Routes");
  const [query, setQuery] = useState("");
  const routesQ = useRoutes(!USE_SAMPLE);
  const tripsQ = useTrips(!USE_SAMPLE);

  if (!USE_SAMPLE && (routesQ.isPending || tripsQ.isPending)) {
    return (
      <AppScreen title="Routes & schedule">
        <LoadingState label="Loading routes" />
      </AppScreen>
    );
  }
  if (!USE_SAMPLE && routesQ.isError) {
    return (
      <AppScreen title="Routes & schedule">
        <ErrorState error={routesQ.error} onRetry={routesQ.refetch} title="Couldn't load routes" />
      </AppScreen>
    );
  }

  const routes = USE_SAMPLE ? routesSample : routesQ.data || [];
  const trips = USE_SAMPLE ? [] : tripsQ.data || [];
  const rows = USE_SAMPLE ? routes : routes.map((r, i) => toRouteRow(r, i, trips));

  const shown = rows.filter((r) => {
    const isActive = r.status ? r.status === "ACTIVE" : true;
    const matchesTab = filter === "All Routes" || (filter === "Active" ? isActive : !isActive);
    const text = `${r.from} ${r.to} ${r.badge} ${r.name || ""}`.toLowerCase();
    return matchesTab && text.includes(query.toLowerCase());
  });

  return (
    <AppScreen title="Routes & schedule">
      <div className="flex h-10 items-center gap-2 rounded-[10px] border border-black/[0.12] bg-white px-[9px]">
        <Search className="size-6 shrink-0 opacity-50" strokeWidth={1.6} aria-hidden="true" />
        <input
          aria-label="Search routes, stops or locations"
          placeholder="Search routes, stops or locations"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-transparent text-base font-medium tracking-[0.5px] text-ink outline-none placeholder:text-ink/50"
        />
      </div>
      <UniversityNotice />
      <SegmentTabs className="mt-5" tabs={["All Routes", "Active", "Inactive"]} value={filter} onChange={setFilter} />
      <div className="mt-5 flex flex-col gap-[18px]">
        {shown.length === 0 && (
          <EmptyState
            title={rows.length ? "No routes match your search" : "No routes yet"}
            message={rows.length ? "Try a different route or clear the search." : "Your transport admin has not added routes for your university yet."}
          />
        )}
        {shown.map((r) => (
          <Link key={r.id} to={`/student/routes/${r.id}`} className={cn(cardClass, "relative block px-[17px] py-[9px]")}>
            <span className="flex h-7 w-[84px] items-center justify-center rounded-[12px] font-dm text-[14px] font-medium tracking-[-0.28px] text-white" style={{ background: r.color }}>
              {r.badge}
            </span>
            <div className={cn(value, "mt-[7px] flex items-center gap-[18px]")}>
              {r.from}
              <ArrowRight className="size-3" strokeWidth={2} aria-hidden="true" />
              {r.to}
            </div>
            <div className="mt-[7px] flex items-center">
              <div className="w-[113px]">
                <p className={label}>Next Departure</p>
                <p className={value}>{r.departs}</p>
              </div>
              <span className="mr-[34px] h-[34px] w-px bg-black/20" aria-hidden="true" />
              <div>
                <p className={label}>Est. Arrival</p>
                <p className={value}>{r.arrives}</p>
              </div>
            </div>
            <ChevronRight className="absolute right-3 top-[47px] size-4 text-ink-soft" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </AppScreen>
  );
}

// ---------- Payment method ----------
const methods = [
  { id: "card", title: "Card Payment", note: "Visa, Mastercard, Verve", icon: CreditCard },
  { id: "bank", title: "Bank Transfer", note: "Pay with your bank account", icon: Landmark },
  { id: "ussd", title: "USSD", note: "*737#", icon: Smartphone },
  { id: "wallet", title: "Wallet", note: "Pay with your e-wallet", icon: Wallet },
];

const PAYMENT_MISSING =
  "This backend has no payment endpoint and trips have no fare field yet, so there is nothing to charge. Ask your transport admin how payment is collected for now.";

export function PaymentMethod() {
  const navigate = useNavigate();
  const [method, setMethod] = useState("bank");
  const total = USE_SAMPLE ? "₦600.00" : null;

  return (
    <main className="relative min-h-dvh overflow-hidden bg-white">
      <AuthBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-[440px] px-[25px] pt-[44px]">
        <button type="button" onClick={() => navigate(-1)} className="flex items-center gap-3 text-[18px] font-medium text-ink">
          <ArrowLeft className="size-5" aria-hidden="true" /> Payment Method
        </button>
        {!total ? (
          <Unavailable title="Payments aren't connected" message={PAYMENT_MISSING} />
        ) : (
          <>
            <div className="mt-5 flex h-[42px] items-center justify-between rounded-[8px] bg-[#e2efec] px-4 text-[14px] text-ink">
              <span>Total Amount</span>
              <span className="font-medium">{total}</span>
            </div>
            <p className="mb-3 mt-6 text-[12px] font-bold text-ink">Choose Payment Method</p>
            <div role="radiogroup" aria-label="Payment method" className="flex flex-col gap-3">
              {methods.map(({ id, title, note, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={method === id}
                  onClick={() => setMethod(id)}
                  className="flex items-center gap-4 rounded-[10px] border border-black/10 bg-white px-4 py-3 text-left shadow-sm"
                >
                  <Icon className="size-6 shrink-0 text-ink" strokeWidth={1.6} aria-hidden="true" />
                  <span className="flex-1">
                    <span className="block text-[11px] font-medium text-ink">{title}</span>
                    <span className="block text-[9px] text-ink-soft">{note}</span>
                  </span>
                  <span className="grid size-[18px] place-items-center rounded-full border border-ink">
                    {method === id && <span className="size-2.5 rounded-full bg-ink" />}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate(method === "bank" ? "/student/payment/bank" : "/student/processing")}
              className="mt-8 flex h-[50px] w-full items-center justify-center gap-6 rounded-[10px] bg-primary text-[14px] font-semibold text-white"
            >
              Continue to payment <ArrowRight className="size-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </main>
  );
}

// ---------- Bank transfer ----------
function CopyButton({ text, label: aria }) {
  return (
    <button type="button" aria-label={aria} onClick={() => navigator.clipboard?.writeText(text)} className="text-primary">
      <Copy className="size-4" aria-hidden="true" />
    </button>
  );
}

export function BankTransfer() {
  const navigate = useNavigate();
  const [left, setLeft] = useState(30 * 60);
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const clock = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  const account = USE_SAMPLE ? { bank: "Access Bank", number: "1234567890", amount: "600" } : null;

  return (
    <AuthScreen bus={false} logoTop={30} padX={14}>
      {!account ? (
        <Unavailable title="Bank transfer details aren't available" message={PAYMENT_MISSING} />
      ) : (
        <>
          <div className="mt-2 flex items-center rounded-[10px] border border-black/10 bg-white px-3 py-2 text-[11px] text-ink shadow-sm">
            <Landmark className="mr-2 size-5" aria-hidden="true" /> Pay with Bank Transfer
            <span className="mx-3 h-5 w-px bg-black/20" />
            <span className="ml-auto">Pay <b>₦{account.amount}</b></span>
          </div>
          <div className="mt-4 flex flex-col items-center text-center">
            <span className="rounded-md bg-[#f6e3a3] px-3 py-1 text-[8px] font-medium text-[#7a5a00]">BANK TRANSFER</span>
            <p className="mt-3 text-[15px] font-bold text-ink">Transfer ₦{account.amount} to the account below</p>
            <p className="mt-1 max-w-[260px] text-[10px] text-ink-soft">Use your bank app or visit any bank branch to make the payment.</p>
          </div>
          <div className="mt-4 rounded-[10px] border border-black/10 bg-white p-3 shadow-sm">
            <p className="flex items-center gap-2 text-[11px] font-medium text-ink"><Landmark className="size-4" aria-hidden="true" /> Bank Account Details</p>
            <div className="mt-3 rounded-lg bg-surface p-3">
              <div className="flex items-center justify-between">
                <div><p className="text-[8px] text-ink-soft">BANK NAME</p><p className="text-[12px] font-medium text-ink">{account.bank}</p></div>
                <span className="text-[14px] font-bold text-[#f58220]">access</span>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-md bg-white px-2 py-1.5">
                <div><p className="text-[8px] text-ink-soft">ACCOUNT NUMBER</p><p className="text-[12px] font-medium text-ink">{account.number}</p></div>
                <CopyButton text={account.number} label="Copy account number" />
              </div>
              <div className="mt-2 flex items-center justify-between rounded-md bg-white px-2 py-1.5">
                <div><p className="text-[8px] text-ink-soft">AMOUNT</p><p className="text-[12px] font-bold text-primary">₦{account.amount}</p></div>
                <CopyButton text={account.amount} label="Copy amount" />
              </div>
              <p className="mt-3 flex items-start gap-2 rounded-md bg-white px-2 py-1.5 text-[8px] text-ink-soft">
                <Info className="size-3.5 shrink-0" aria-hidden="true" />
                <span>This account is for this transaction only and expires in <b className="text-ink">{clock}</b></span>
              </p>
            </div>
          </div>
          <p className="mt-3 flex items-center gap-3 rounded-lg bg-[#dff1e6] px-3 py-2 text-[8px] text-ink">
            <Smartphone className="size-4 shrink-0" aria-hidden="true" />
            After making the transfer, click the button below to confirm your payment.
          </p>
          <button type="button" onClick={() => navigate("/student/processing")} className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-[10px] bg-primary text-[11px] font-semibold text-white">
            <CheckCircle2 className="size-4" aria-hidden="true" /> I've Sent the Money
          </button>
          <button type="button" onClick={() => navigate("/student/payment")} className="mb-6 mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-primary text-[11px] font-semibold text-primary">
            <X className="size-4" aria-hidden="true" /> Cancel Payment
          </button>
        </>
      )}
    </AuthScreen>
  );
}

// ---------- Processing payment ----------
export function Processing() {
  const navigate = useNavigate();
  const amount = USE_SAMPLE ? "₦550.00" : null;
  useEffect(() => {
    // Demo only. With the real API there is no payment status to poll, so the screen never advances on its own.
    if (!USE_SAMPLE) return undefined;
    const t = setTimeout(() => navigate("/student/booking-success", { replace: true }), 3000);
    return () => clearTimeout(t);
  }, [navigate]);

  return (
    <main className="flex min-h-dvh flex-col bg-white">
      <div className="relative flex h-[190px] justify-center overflow-hidden pt-8">
        <AuthBackdrop />
        <div className="relative"><Logo /></div>
      </div>
      <div className="flex flex-1 flex-col items-center bg-[#173a3c] px-6 pt-12 text-center text-white">
        {amount ? (
          <>
            <p className="text-[34px] font-medium">{amount}</p>
            <p className="mt-1 text-sm">Processing payment...</p>
            <div className="relative mt-12 grid size-[110px] place-items-center">
              <span className="absolute inset-0 animate-spin rounded-full border border-dashed border-accent" aria-hidden="true" />
              <CreditCard className="size-14 text-accent" strokeWidth={1.4} aria-hidden="true" />
            </div>
            <p className="mt-16 max-w-[260px] text-[13px]">Please do not close this screen while we process your payment.</p>
            <p className="mt-10 flex w-full max-w-[392px] items-center justify-center gap-2 rounded-md bg-primary py-2.5 text-[11px]">
              <ShieldCheck className="size-4" aria-hidden="true" /> Your Payment is Secure
            </p>
          </>
        ) : (
          <div className="mt-6 w-full max-w-[360px] rounded-xl bg-white py-2 text-ink">
            <Unavailable title="No payment to process" message={PAYMENT_MISSING} />
          </div>
        )}
      </div>
    </main>
  );
}

// ---------- Payment successful ----------
function DetailRow({ icon: Icon, name, children }) {
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon className="mt-1 size-4 shrink-0 text-ink" aria-hidden="true" />
      <div>
        <p className="text-[9px] text-ink-soft">{name}</p>
        <p className="text-[10px] font-medium text-ink">{children}</p>
      </div>
    </div>
  );
}

export function PaymentSuccess() {
  const location = useLocation();
  const bookingsQ = useBookings(!USE_SAMPLE);
  const ref = new URLSearchParams(location.search).get("ref");
  const list = bookingsQ.data || [];
  const booking = list.find((b) => b.booking_reference === ref) || list[0];

  if (!USE_SAMPLE && bookingsQ.isPending) {
    return (
      <AuthScreen bus={false} logoTop={20} padX={14}>
        <LoadingState label="Loading your booking" />
      </AuthScreen>
    );
  }

  const t = USE_SAMPLE
    ? ticketSample
    : booking && {
        reference: booking.booking_reference,
        route: booking.route_name,
        when: formatDateTime(booking.booked_at),
        shuttle: booking.vehicle_registration,
        total: "—",
      };

  return (
    <AuthScreen bus={false} logoTop={20} padX={14}>
      {!t ? (
        <Unavailable title="No confirmed booking yet" message="There is no payment status on this backend, so this screen opens from a real booking reference only." />
      ) : (
        <div className="flex flex-col items-center pt-2 text-center">
          <CheckCircle2 className="size-14 text-primary" aria-hidden="true" />
          <h1 className="mt-2 text-[20px] font-medium text-ink">Booking Confirmed</h1>
          <p className="text-[9px] text-ink-soft">Your shuttle seat has been booked</p>
          <div className="mt-4 w-full rounded-[10px] bg-[#dcefe8] py-2">
            <p className="text-[9px] text-ink-soft">Booking Reference</p>
            <p className="flex items-center justify-center gap-2 text-[18px] font-semibold text-primary">{t.reference} <CopyButton text={t.reference} label="Copy booking reference" /></p>
          </div>
          <div className="mt-3 w-full rounded-[10px] border border-black/10 bg-white px-3 py-1 text-left shadow-sm">
            <DetailRow icon={MapPin} name="Route">{t.route}</DetailRow>
            <DetailRow icon={CalendarDays} name="Date & Time">{t.when}</DetailRow>
            <DetailRow icon={BusFront} name="Shuttle Number">{t.shuttle}</DetailRow>
            <DetailRow icon={ClipboardCheck} name="Total Paid">{t.total}</DetailRow>
            <div className="mb-2 flex items-center justify-between rounded-md bg-surface px-2 py-1 text-[8px] text-ink-soft">
              Payment Status <span className="rounded-full bg-[#f4b400] px-2 text-white">{USE_SAMPLE ? "Completed" : "Not tracked"}</span>
            </div>
          </div>
          <Link to={`/student/ticket${t.reference ? `?ref=${encodeURIComponent(t.reference)}` : ""}`} className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#f2cf3a] text-[11px] font-medium text-ink">
            <Ticket className="size-4" aria-hidden="true" /> View my Ticket
          </Link>
          <Link to="/student" className="mb-6 mt-2 flex h-9 w-full items-center justify-center rounded-md bg-[#e4e4e4] text-[11px] font-medium text-ink">
            Back to Dashboard
          </Link>
        </div>
      )}
    </AuthScreen>
  );
}

// ---------- My ticket ----------
const ticketTone = { ACTIVE: "green", USED: "grey", CANCELLED: "red", EXPIRED: "grey" };

export function MyTicket() {
  const [params] = useSearchParams();
  const bookingsQ = useBookings(!USE_SAMPLE);
  const ticketsQ = useTickets(!USE_SAMPLE);

  if (!USE_SAMPLE && (ticketsQ.isPending || bookingsQ.isPending)) {
    return (
      <AppScreen title="My Ticket">
        <LoadingState label="Loading your ticket" />
      </AppScreen>
    );
  }

  const ref = params.get("ref");
  const tickets = ticketsQ.data || [];
  const bookings = bookingsQ.data || [];
  const ticket = tickets.find((t) => t.booking_reference === ref) || tickets[0];
  const booking = bookings.find((b) => b.booking_reference === ref) || bookings[0];

  // The QR token and ticket number come from GET /tickets/. Nothing is invented:
  // if the backend has not issued a ticket yet, the booking reference shows alone.
  const t = USE_SAMPLE
    ? ticketSample
    : ticket
      ? {
          reference: ticket.ticket_number || ticket.booking_reference,
          qrToken: ticket.qr_token,
          status: ticket.status,
          route: ticket.route_name,
          when: formatDateTime(ticket.departure_time),
          shuttle: ticket.vehicle_registration,
          passenger: ticket.student_username,
        }
      : booking && {
          reference: booking.booking_reference,
          qrToken: null,
          status: booking.status,
          route: booking.route_name,
          when: formatDateTime(booking.booked_at),
          shuttle: booking.vehicle_registration,
          passenger: "—",
        };

  return (
    <AppScreen title="My Ticket">
      {!t ? (
        <Unavailable title="No ticket yet" message="A ticket appears here after you book a shuttle." />
      ) : (
        <div className="rounded-[10px] border border-black/10 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Logo className="h-9 w-auto" tagline={false} />
              <div className="leading-tight">
                <p className="text-[9px] font-bold text-ink">CFluxShuttle</p>
                <p className="text-[8px] text-ink-soft">Campus Shuttle Ticket</p>
              </div>
            </div>
            {USE_SAMPLE ? (
              <span className="rounded-md bg-primary px-3 py-0.5 text-[9px] font-medium text-white">Paid</span>
            ) : (
              <Pill tone={ticketTone[t.status] || bookingTone[t.status] || "grey"} className="text-[9px]">{humanize(t.status)}</Pill>
            )}
          </div>
          {t.qrToken ? (
            <>
              <div className="mt-4 flex justify-center">
                <QRCode value={t.qrToken} size={120} aria-label={`Ticket QR code for ${t.reference}`} />
              </div>
              <p className="mt-2 text-center text-[9px] text-ink-soft">Ticket Number</p>
              <p className="text-center text-[18px] font-bold text-ink">{t.reference}</p>
              <p className="mt-1 text-center text-[8px] text-ink-soft">
                {USE_SAMPLE
                  ? "Sample ticket — this QR is not valid for boarding."
                  : "Show this QR at boarding. The backend issues and verifies it."}
              </p>
            </>
          ) : (
            <div className="mt-4 rounded-lg bg-surface px-3 py-6 text-center">
              <p className="text-[11px] font-medium text-ink">{t.reference}</p>
              <p className="mt-1 text-[9px] text-ink-soft">No QR yet — the backend has not issued a ticket for this booking.</p>
            </div>
          )}
          <div className="mt-3 divide-y divide-black/5">
            <DetailRow icon={MapPin} name="Route">{t.route}</DetailRow>
            <DetailRow icon={CalendarDays} name="Date & Time">{t.when}</DetailRow>
            <DetailRow icon={BusFront} name="Shuttle Number">{t.shuttle}</DetailRow>
            <DetailRow icon={Check} name="Passenger">{t.passenger}</DetailRow>
          </div>
          <button type="button" onClick={() => window.print()} className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-md border border-[#e9d98a] bg-[#fff8d6] text-[10px] text-ink">
            <Download className="size-3.5" aria-hidden="true" /> Download Ticket
          </button>
          <button
            type="button"
            onClick={() => (navigator.share ? navigator.share({ title: "CFluxShuttle ticket", text: `Booking ${t.reference}` }) : navigator.clipboard?.writeText(t.reference))}
            className="mt-2 flex h-9 w-full items-center justify-center gap-2 rounded-md border border-black/10 text-[10px] text-ink"
          >
            <Share2 className="size-3.5" aria-hidden="true" /> Share Ticket
          </button>
        </div>
      )}
    </AppScreen>
  );
}

// ---------- Student home (read from Figma frame 135:354) ----------
export function StudentHome() {
  const { user: authUser } = useAuth();
  // With sample data on and nobody logged in, show a realistic name for demos.
  const user = authUser || (USE_SAMPLE ? demoStudent : null);
  const navigate = useNavigate();
  const tripsQ = useTrips(!USE_SAMPLE);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const near = USE_SAMPLE ? studentHomeSample : null;
  const next = USE_SAMPLE ? null : nextTrip(tripsQ.data || []);
  const fields = [{ icon: MapPin, label: "Pick up location" }, { icon: MapPin, label: "Destination" }, { icon: CalendarDays, label: "Choose date & time" }];
  const actions = [
    { to: "/student/track", label: "Track shuttle", icon: BusFront },
    { to: "/student/routes", label: "Routes & Schedule", icon: RouteIcon },
    { to: "/student/bookings", label: "My Bookings", icon: Ticket },
    { to: "/student/bookings", label: "Ride History", icon: History },
  ];
  return (
    <div className="min-h-dvh bg-[#073538]">
      <header className="text-white">
        <div className="relative mx-auto w-full max-w-[440px] px-[26px] pb-6 pt-[70px]">
          <button type="button" aria-label="Notifications" className="absolute right-[34px] top-[46px]">
            <Bell className="size-5" strokeWidth={1.6} />
            <span className="absolute right-0 top-0 size-1.5 rounded-full bg-accent" />
          </button>
          <div className="flex items-center gap-3">
            <span className="grid size-[58px] shrink-0 place-items-center rounded-full bg-[#e3f1ee] text-xl font-medium text-ink">
              {(user?.first_name?.[0] || "S").toUpperCase()}
            </span>
            <div>
              <p className="text-[12px]">{greeting}</p>
              <p className="text-[22px] font-bold leading-7">{user?.first_name || "Student"} <span aria-hidden="true">👋</span></p>
              <p className="text-[11px]">{user?.university_name || "University not set"}</p>
            </div>
          </div>
        </div>
      </header>
      <div className="min-h-[calc(100dvh-170px)] rounded-t-[20px] bg-white pb-[100px] pt-5">
        <div className="mx-auto w-full max-w-[440px] px-[26px]">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-full bg-[#dff1ea] text-primary"><BusFront className="size-6" aria-hidden="true" /></span>
            <h2 className="text-[18px] font-medium text-ink">Where are you heading?</h2>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            {fields.map(({ icon: Icon, label: text }) => (
              <button key={text} type="button" onClick={() => navigate("/student/routes")} className="flex h-10 w-full items-center gap-3 rounded-lg border border-black/25 px-3 text-left text-[12px] text-ink-soft">
                <Icon className="size-4 text-black" aria-hidden="true" />
                <span className="flex-1">{text}</span>
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => navigate("/student/routes")} className="relative mt-3 flex h-11 w-full items-center justify-center rounded-lg bg-[#f7d000] text-[14px] font-semibold text-ink">
            <BusFront className="absolute left-4 size-5 text-primary" aria-hidden="true" />
            Book a Shuttle
            <ArrowRight className="absolute right-4 size-5" aria-hidden="true" />
          </button>

          {USE_SAMPLE && near && (
            <Link to="/student/track" className="mt-5 block rounded-xl bg-[#e6f4ee] p-3">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full bg-white text-primary"><BusFront className="size-5" aria-hidden="true" /></span>
                <div className="flex-1">
                  <p className="flex items-center gap-1.5 text-[12px] font-bold text-primary"><span className="size-1.5 rounded-full bg-[#2a9d5c]" /> Shuttle nearby</p>
                  <p className="text-[10px] text-ink-soft">Arrives in {near.nearbyMinutes} min</p>
                </div>
                <ChevronRight className="size-4 text-ink-soft" aria-hidden="true" />
              </div>
              <MapPreview eta={`${near.nearbyMinutes} min`} className="mt-3 h-[110px] rounded-lg" />
            </Link>
          )}

          {!USE_SAMPLE && (
            <div className="mt-5 rounded-xl bg-[#e6f4ee] p-3">
              {tripsQ.isPending ? (
                <LoadingState label="Finding the next shuttle" />
              ) : tripsQ.isError ? (
                <ErrorState error={tripsQ.error} onRetry={tripsQ.refetch} title="Couldn't load trips" />
              ) : next ? (
                <Link to="/student/routes" className="block">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-white text-primary"><BusFront className="size-5" aria-hidden="true" /></span>
                    <div className="flex-1">
                      <p className="flex items-center gap-1.5 text-[12px] font-bold text-primary">
                        <span className="size-1.5 rounded-full bg-[#2a9d5c]" /> Next shuttle
                      </p>
                      <p className="text-[10px] text-ink-soft">{next.route_name} · {formatTime(next.departure_time)}</p>
                      <p className="text-[10px] text-ink-soft">{next.available_seats} seats left · {next.vehicle_registration}</p>
                    </div>
                    <ChevronRight className="size-4 text-ink-soft" aria-hidden="true" />
                  </div>
                </Link>
              ) : (
                <p className="px-1 py-2 text-[10px] text-ink-soft">No upcoming trips yet. Routes appear here once your transport admin adds a schedule.</p>
              )}
            </div>
          )}

          <div className="mb-3 mt-5 flex items-center justify-between">
            <h2 className="text-[13px] font-bold text-ink">Quick Actions</h2>
            <Link to="/student/routes" className="text-[11px] font-medium text-primary">See all</Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {actions.map(({ to, label: text, icon: Icon }) => (
              <Link key={text} to={to} className="flex h-12 items-center gap-2 rounded-lg bg-[#e6f4ee] px-3 text-[11px] text-ink">
                <span className="grid size-7 place-items-center rounded-md bg-white/70 text-primary"><Icon className="size-4" aria-hidden="true" /></span>
                <span className="flex-1">{text}</span>
                <ChevronRight className="size-3 text-ink-soft" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- My bookings (Figma 185:811) ----------
const bookingTabLabel = { All: "All", CONFIRMED: "Upcoming", COMPLETED: "Completed", CANCELLED: "Cancelled" };

export function MyBookings() {
  const [tab, setTab] = useState("All");
  const bookingsQ = useBookings(!USE_SAMPLE);

  if (!USE_SAMPLE && bookingsQ.isPending) {
    return (
      <AppScreen title="My bookings">
        <LoadingState label="Loading your bookings" />
      </AppScreen>
    );
  }
  if (!USE_SAMPLE && bookingsQ.isError) {
    return (
      <AppScreen title="My bookings">
        <ErrorState error={bookingsQ.error} onRetry={bookingsQ.refetch} title="Couldn't load your bookings" />
      </AppScreen>
    );
  }

  const rows = USE_SAMPLE
    ? studentBookingsSample
    : (bookingsQ.data || []).map((b) => ({
        id: b.id,
        status: b.status,
        ref: b.booking_reference,
        date: formatDateTime(b.booked_at),
        route: b.route_name,
        shuttle: b.vehicle_registration || b.driver_username || "—",
      }));

  const shown = rows.filter((b) => tab === "All" || b.status === tab);

  return (
    <AppScreen title="My bookings" back={false}>
      <SegmentTabs
        className="gap-2 [&>button]:h-9 [&>button]:text-[12px]"
        tabs={Object.keys(bookingTabLabel).map((k) => ({ value: k, label: bookingTabLabel[k] }))}
        value={tab}
        onChange={setTab}
      />
      <div className="mt-4 flex flex-col gap-3">
        {shown.length === 0 && (
          <EmptyState
            title={rows.length ? "No bookings in this tab" : "No bookings yet"}
            message={rows.length ? "Try another tab." : "Book a shuttle and your tickets will appear here."}
          />
        )}
        {shown.map((b) => (
          <Link key={b.id} to={`/student/ticket?ref=${b.ref}`} className={cn(cardClass, "flex items-center gap-3 p-3")}>
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
              <Ticket className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 text-[10px] text-ink-soft">
              <Pill tone={bookingTone[b.status] || "grey"} className="text-[9px]">{bookingTabLabel[b.status] || humanize(b.status)}</Pill>
              <p className="mt-1 truncate text-[12px] font-bold text-ink">{b.ref}</p>
              <p className="flex items-center gap-1"><CalendarDays className="size-3" aria-hidden="true" /> {b.date}</p>
              <p className="flex items-center gap-1"><MapPin className="size-3" aria-hidden="true" /> {b.route}</p>
              <p className="flex items-center gap-1"><BusFront className="size-3" aria-hidden="true" /> {b.shuttle}</p>
            </div>
            <ChevronRight className="size-4 shrink-0 text-ink-soft" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </AppScreen>
  );
}

// ---------- Route details and map (Figma 179:607) ----------
export function RouteDetails() {
  const { routeId } = useParams();
  const routeQ = useRoute(USE_SAMPLE ? null : routeId);
  const tripsQ = useTrips(!USE_SAMPLE);

  if (!USE_SAMPLE && routeQ.isPending) {
    return (
      <AppScreen title="Route details">
        <LoadingState label="Loading the route" />
      </AppScreen>
    );
  }
  if (!USE_SAMPLE && routeQ.isError) {
    return (
      <AppScreen title="Route details">
        <ErrorState error={routeQ.error} onRetry={routeQ.refetch} title="Couldn't load this route" />
      </AppScreen>
    );
  }

  const route = USE_SAMPLE ? routeDetailsSample : routeQ.data;

  if (!route) {
    return (
      <AppScreen title="Route details">
        <EmptyState title="Route not found" message="It may have been removed. Go back to the route list." />
      </AppScreen>
    );
  }

  const [from, to] = USE_SAMPLE ? [route.from, route.to] : splitRoute(route.name);
  const stops = USE_SAMPLE
    ? route.stops
    : [...(route.stops || [])]
        .sort((a, b) => a.sequence - b.sequence)
        .map((s) => ({ id: s.id, name: s.name, sequence: s.sequence, pickup: s.is_pickup_point, dropoff: s.is_dropoff_point }));

  const departures = USE_SAMPLE
    ? route.departures
    : (tripsQ.data || [])
        .filter((t) => String(t.route_id) === String(route.id))
        .sort((a, b) => new Date(a.departure_time) - new Date(b.departure_time))
        .slice(0, 4)
        .map((t) => ({
          id: t.id,
          time: formatTime(t.departure_time),
          arrives: formatTime(t.arrival_time),
          seats: t.available_seats,
          status: t.status,
        }));

  const bookable = departures.find((d) => !["COMPLETED", "CANCELLED"].includes(d.status));

  return (
    <AppScreen title="Route details">
      <MapPreview className="h-[170px] rounded-[10px]" />
      <p className="mt-1.5 text-[8px] leading-3 text-ink-soft">Map is illustrative. Stop coordinates come from the backend.</p>

      <div className="mt-4 flex items-center gap-2">
        <span className="flex h-7 items-center rounded-[12px] bg-primary px-3 font-dm text-[13px] font-medium text-white">
          {USE_SAMPLE ? route.badge : route.code || "Route"}
        </span>
        <Pill tone={route.status === "ACTIVE" ? "green" : "grey"} className="text-[9px]">{humanize(route.status || "ACTIVE")}</Pill>
      </div>
      <h2 className={cn(value, "mt-2 flex items-center gap-2")}>
        {from} <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" /> {to}
      </h2>
      {route.description && <p className="mt-1 text-[11px] leading-4 text-ink-soft">{route.description}</p>}

      <h3 className="mb-2 mt-5 text-[13px] font-bold text-ink">Stops</h3>
      {stops.length === 0 ? (
        <EmptyState title="No stops on this route" message="Your transport admin has not added stops yet." />
      ) : (
        <ol className="relative ml-1 border-l border-dashed border-black/20 pl-5">
          {stops.map((s) => (
            <li key={s.id} className="relative pb-4 last:pb-0">
              <span className="absolute -left-[29px] grid size-5 place-items-center rounded-full bg-primary text-[9px] font-bold text-white">{s.sequence}</span>
              <p className="text-[12px] font-medium text-ink">{s.name}</p>
              <div className="mt-1 flex gap-1.5">
                {s.pickup && <Pill tone="green" className="px-2 py-0 text-[8px]">Pickup</Pill>}
                {s.dropoff && <Pill tone="blue" className="px-2 py-0 text-[8px]">Drop-off</Pill>}
              </div>
            </li>
          ))}
        </ol>
      )}

      <h3 className="mb-2 mt-5 text-[13px] font-bold text-ink">Upcoming departures</h3>
      {departures.length === 0 ? (
        <EmptyState title="No departures scheduled" message="Trips for this route will appear once an admin schedules them." />
      ) : (
        <div className="flex flex-col gap-2">
          {departures.map((d) => (
            <div key={d.id} className={cn(cardClass, "flex items-center gap-3 px-3 py-2.5")}>
              <div className="flex-1">
                <p className="text-[12px] font-medium text-ink">{d.time} → {d.arrives}</p>
                <p className="text-[9px] text-ink-soft">{typeof d.seats === "number" ? `${d.seats} seats left` : d.seats}</p>
              </div>
              <Pill tone={tripTone[d.status] || "grey"} className="text-[8px]">{humanize(d.status || "SCHEDULED")}</Pill>
            </div>
          ))}
        </div>
      )}

      {bookable ? (
        <Link to={`/student/book?trip=${bookable.id}`} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-primary text-[13px] font-semibold text-white">
          Book this route <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <p className="mt-5 rounded-[10px] bg-surface px-3 py-3 text-center text-[10px] text-ink-soft">No trip on this route can be booked right now.</p>
      )}
    </AppScreen>
  );
}

// ---------- Track shuttle (Figma 183:719) ----------
export function TrackShuttle() {
  const tripsQ = useTrips(!USE_SAMPLE);
  const next = USE_SAMPLE ? null : nextTrip(tripsQ.data || []);
  const t = USE_SAMPLE
    ? trackingSample
    : next && {
        shuttle: next.vehicle_registration,
        status: humanize(next.status),
        nextStop: splitRoute(next.route_name)[1] || next.route_name,
        eta: formatTime(next.departure_time),
      };

  if (!USE_SAMPLE && tripsQ.isPending) {
    return (
      <AppScreen title="Track shuttle" flush>
        <div className="px-[29px] pt-4"><LoadingState label="Finding the shuttle" /></div>
      </AppScreen>
    );
  }
  if (!USE_SAMPLE && tripsQ.isError) {
    return (
      <AppScreen title="Track shuttle" flush>
        <div className="px-[29px] pt-4"><ErrorState error={tripsQ.error} onRetry={tripsQ.refetch} title="Couldn't load the shuttle" /></div>
      </AppScreen>
    );
  }

  return (
    <AppScreen title="Track shuttle" flush>
      {!t ? (
        <div className="px-[29px] pt-4">
          <EmptyState title="No shuttle to track" message="A shuttle appears here once a trip is scheduled for your university." />
        </div>
      ) : (
        <div className="relative h-[calc(100dvh-132px-73px)]">
          <MapPreview eta={t.eta} className="absolute inset-x-0 top-0 h-[62%]" />
          <span className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-[#2a9d5c] px-3 py-1 text-[11px] font-medium text-white">
            <span className="size-1.5 rounded-full bg-white" /> Live
          </span>
          {!USE_SAMPLE && (
            <p className="absolute inset-x-4 top-16 rounded-md bg-white/90 px-3 py-1.5 text-center text-[8px] text-ink-soft">
              Live GPS is not provided by this backend. The map and position are illustrative.
            </p>
          )}
          <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-white px-5 pb-4 pt-3 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
            <span className="mx-auto mb-3 block h-1 w-10 rounded-full bg-black/15" aria-hidden="true" />
            <div className="flex items-center gap-3">
              <span className="grid size-[68px] shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                <BusFront className="size-8" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[14px] font-medium text-ink">{t.shuttle}</p>
                <p className="flex items-center gap-1 text-[9px] text-[#2a9d5c]"><span className="size-1.5 rounded-full bg-[#2a9d5c]" /> {t.status}</p>
                <p className="mt-1 text-[10px] text-ink">{USE_SAMPLE ? "Next Stop" : "Heads to"}</p>
                <p className="text-[10px] text-ink-soft">{t.nextStop}</p>
              </div>
            </div>
            <Link to="/student/routes" className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-primary text-[11px] font-semibold text-white">
              View route details <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </AppScreen>
  );
}

// ---------- Profile (Figma 186:1022) ----------
export function StudentProfile() {
  const { user: authUser, logout } = useAuth();
  const user = authUser || (USE_SAMPLE ? demoStudent : null);
  const navigate = useNavigate();
  const toast = useToast();

  const name = [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.username || "Student";
  const initials = [user?.first_name?.[0], user?.last_name?.[0]].filter(Boolean).join("").toUpperCase() || "S";

  const rows = [
    { label: "Book a shuttle", icon: BusFront, to: "/student/book" },
    { label: "Track shuttle", icon: MapPin, to: "/student/track" },
    { label: "Manage bookings", icon: Ticket, to: "/student/bookings" },
    { label: "Routes & schedules", icon: RouteIcon, to: "/student/routes" },
    { label: "Ride history", icon: History, to: "/student/bookings" },
    { label: "Wallet", icon: Wallet, note: "No wallet endpoint on this backend yet." },
    { label: "Profile and support", icon: UserRound, to: "/support" },
  ];

  return (
    <AppScreen title="Profile" back={false}>
      <div className="flex items-center gap-4">
        <Initials text={initials} className="size-[76px] text-2xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] font-medium text-primary">{name}</p>
          <p className="truncate text-[9px] text-ink-soft">{user?.email || "No email on this account"}</p>
          <p className="truncate text-[9px] text-ink-soft">{user?.username || "—"} · {user?.university_name || "No university linked"}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-[10px] bg-surface px-4 py-3">
        <span className="flex items-center gap-2 text-[11px] font-medium text-ink"><UserRound className="size-4" aria-hidden="true" /> Student mode</span>
        <Pill tone="green" className="text-[9px]">Active</Pill>
      </div>

      <ul className="mt-3 divide-y divide-black/10">
        {rows.map(({ label, icon: Icon, to, note }) => (
          <li key={label}>
            {to ? (
              <Link to={to} className="flex items-center gap-4 py-4 text-[11px] text-ink">
                <Icon className="size-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span className="flex-1">{label}</span>
                <ChevronRight className="size-3 text-ink-soft" aria-hidden="true" />
              </Link>
            ) : (
              <button type="button" onClick={() => toast.info(note)} className="flex w-full items-center gap-4 py-4 text-left text-[11px] text-ink">
                <Icon className="size-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span className="flex-1">{label}</span>
                <ChevronRight className="size-3 text-ink-soft" aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
      </ul>

      <p className="mt-4 text-[9px] leading-4 text-ink-soft">
        Editing your name, email or password needs a profile update endpoint, which this backend does not expose yet.
      </p>

      <button
        type="button"
        onClick={async () => { await logout(); navigate("/login", { replace: true }); }}
        className="mx-auto mt-5 flex items-center gap-2 text-[11px] font-semibold text-[#e53935]"
      >
        <LogOut className="size-4" aria-hidden="true" /> Log out
      </button>
    </AppScreen>
  );
}

// ---------- Confirm ride / trip details (Figma 152:854) ----------
const SEAT_NOTE =
  "Seat choice is kept on this screen only. The backend books a seat on the trip and does not expose individual seat numbers yet.";

export function ConfirmRide() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const tripsQ = useTrips(!USE_SAMPLE);
  const [seat, setSeat] = useState(null);
  const [seatOpen, setSeatOpen] = useState(false);

  if (!USE_SAMPLE && tripsQ.isPending) {
    return (
      <AppScreen title="Trip details">
        <LoadingState label="Loading the trip" />
      </AppScreen>
    );
  }
  if (!USE_SAMPLE && tripsQ.isError) {
    return (
      <AppScreen title="Trip details">
        <ErrorState error={tripsQ.error} onRetry={tripsQ.refetch} title="Couldn't load the trip" />
      </AppScreen>
    );
  }

  const wanted = params.get("trip");
  const trip = USE_SAMPLE ? confirmRideSample : tripsQ.data?.find((t) => String(t.id) === wanted) || nextTrip(tripsQ.data || []);

  if (!trip) {
    return (
      <AppScreen title="Trip details">
        <EmptyState title="No trip to book" message="Pick a departure from Routes & schedule first." />
      </AppScreen>
    );
  }

  const [from, to] = USE_SAMPLE ? [trip.from, trip.to] : splitRoute(trip.route_name);
  const view = USE_SAMPLE
    ? trip
    : {
        id: trip.id,
        shuttle: trip.vehicle_registration,
        status: trip.status,
        seats: `${trip.available_seats} seats left`,
        route: trip.route_name,
        departs: formatTime(trip.departure_time),
        arrives: formatTime(trip.arrival_time),
        available: trip.available_seats,
      };

  const seatCount = Math.min(USE_SAMPLE ? trip.capacity : view.available || 0, 20);

  return (
    <AppScreen title="Trip details">
      <div className={cn(cardClass, "overflow-hidden")}>
        <div className="bg-[#f2f2f7] px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-bold text-ink">{view.shuttle}</p>
            <Pill tone={USE_SAMPLE ? "green" : tripTone[view.status] || "grey"} className="text-[8px]">
              {USE_SAMPLE ? trip.status : humanize(view.status)}
            </Pill>
          </div>
          <div className="mt-2 flex items-center gap-2 text-[14px] font-medium leading-5 text-ink">
            <span className="min-w-0 flex-1 truncate">{from}</span>
            <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-right">{to}</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 px-4 py-3">
          <div><p className={label}>Seats</p><p className="text-[12px] font-medium text-ink">{view.seats}</p></div>
          <div><p className={label}>Departure</p><p className="text-[12px] font-medium text-ink">{view.departs}</p></div>
          <div><p className={label}>Arrival</p><p className="text-[12px] font-medium text-ink">{view.arrives}</p></div>
        </div>
        <div className="border-t border-black/10 px-4 py-2.5">
          <p className="truncate text-[9px] text-ink-soft">{view.route}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setSeatOpen(true)}
        className="mt-4 h-11 w-full rounded-[10px] border border-black/15 bg-[#f2f2f7] text-[13px] font-medium text-ink"
      >
        {seat ? `Seat ${seat} selected` : "Select seat"}
      </button>
      <button
        type="button"
        onClick={() => navigate(`/student/payment?trip=${view.id}`)}
        className="mt-3 h-11 w-full rounded-[10px] bg-primary text-[13px] font-semibold text-white"
      >
        Proceed to Payment
      </button>
      <p className="mt-3 text-[9px] leading-4 text-ink-soft">{SEAT_NOTE}</p>

      <Modal
        open={seatOpen}
        onClose={() => setSeatOpen(false)}
        title="Select a seat"
        footer={<button type="button" onClick={() => setSeatOpen(false)} className="h-10 w-full rounded-[10px] bg-primary text-[12px] font-semibold text-white">Done</button>}
      >
        <p className="mb-3 text-[10px] leading-4 text-ink-soft">{seatCount} seats on this shuttle.</p>
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: seatCount }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={seat === n}
              onClick={() => setSeat(n)}
              className={cn(
                "h-10 rounded-lg border text-[12px] font-medium",
                seat === n ? "border-primary bg-primary text-white" : "border-black/15 bg-white text-ink"
              )}
            >
              {n}
            </button>
          ))}
        </div>
      </Modal>
    </AppScreen>
  );
}

// Re-export so existing imports keep working.
export { NotConnected };
