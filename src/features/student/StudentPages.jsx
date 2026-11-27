import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import QRCode from "react-qr-code";
import {
  ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, ChevronRight, Copy, CreditCard, Download, Info, Landmark,
  MapPin, Search, Share2, ShieldCheck, Smartphone, Ticket, Wallet, X, BusFront, ClipboardCheck,
} from "lucide-react";
import { AppScreen, NotConnected, SegmentTabs, cardClass } from "../../components/mobile";
import { cn } from "../../components/ui";
import { routesSample, ticketSample, USE_SAMPLE } from "../../data/sample";
import { AuthBackdrop, AuthScreen, Logo } from "../auth/AuthParts";

const label = "text-[12px] leading-4 tracking-[0.4px] text-[rgba(3,55,58,0.5)]";
const value = "text-[16px] font-medium leading-6 tracking-[0.5px] text-ink";

// ---------- Routes & schedule (measured from Figma frame 178:477) ----------
export function RoutesSchedule() {
  const [filter, setFilter] = useState("All Routes");
  const [query, setQuery] = useState("");
  const rows = USE_SAMPLE ? routesSample : null; // TODO(api): GET routes with next departure and estimated arrival

  const shown = rows?.filter((r) => {
    const text = `${r.from} ${r.to} ${r.badge}`.toLowerCase();
    return (filter === "All Routes" || text.includes(filter.toLowerCase())) && text.includes(query.toLowerCase());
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
      <SegmentTabs className="mt-5" tabs={["All Routes", "North Campus", "Main Campus"]} value={filter} onChange={setFilter} />
      <div className="mt-5 flex flex-col gap-[18px]">
        {!shown && <NotConnected what="Routes" />}
        {shown?.length === 0 && <p className="py-8 text-center text-sm text-ink-soft">No routes match your search.</p>}
        {shown?.map((r) => (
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

export function PaymentMethod() {
  const navigate = useNavigate();
  const [method, setMethod] = useState("bank");
  const total = USE_SAMPLE ? "N600.00" : null; // TODO(api): amount comes from the held booking

  return (
    <main className="relative min-h-dvh overflow-hidden bg-white">
      <AuthBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-[440px] px-[25px] pt-[44px]">
        <button type="button" onClick={() => navigate(-1)} className="flex items-center gap-3 text-[18px] font-medium text-ink">
          <ArrowLeft className="size-5" aria-hidden="true" /> Payment Method
        </button>
        {!total ? (
          <NotConnected what="Payment" />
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
  const account = USE_SAMPLE ? { bank: "Access Bank", number: "1234567890", amount: "600" } : null; // TODO(api): account details come from the payment provider

  return (
    <AuthScreen bus={false} logoTop={30} padX={14}>
      {!account ? (
        <NotConnected what="Bank transfer details" />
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
  const amount = USE_SAMPLE ? "₦550.00" : null; // TODO(api): amount from the booking being paid
  useEffect(() => {
    // Demo only: with sample data, move on after 3 seconds. With the real API, poll the booking status instead and
    // go to the success page only when the backend says it is paid.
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
          <NotConnected what="Payment progress" />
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
  const t = USE_SAMPLE ? ticketSample : null; // TODO(api): the confirmed booking
  return (
    <AuthScreen bus={false} logoTop={20} padX={14}>
      {!t ? (
        <NotConnected what="Your booking" />
      ) : (
        <div className="flex flex-col items-center pt-2 text-center">
          <CheckCircle2 className="size-14 text-primary" aria-hidden="true" />
          <h1 className="mt-2 text-[20px] font-medium text-ink">Payment Successful</h1>
          <p className="text-[9px] text-ink-soft">Your Shuttle has been booked</p>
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
              Payment Status <span className="rounded-full bg-[#dcefe8] px-2 text-[#2a9d5c]">Completed</span>
            </div>
          </div>
          <Link to="/student/ticket" className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#f2cf3a] text-[11px] font-medium text-ink">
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
export function MyTicket() {
  const t = USE_SAMPLE ? ticketSample : null; // TODO(api): GET /student/tickets/{id}/ — the QR payload is an opaque token from the server
  return (
    <AppScreen title="My Ticket">
      {!t ? (
        <NotConnected what="Your ticket" />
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
            <span className="rounded-md bg-primary px-3 py-0.5 text-[9px] font-medium text-white">Paid</span>
          </div>
          <div className="mt-4 flex justify-center">
            <QRCode value={t.reference} size={120} aria-label={`Ticket QR code for ${t.reference}`} />
          </div>
          <p className="mt-2 text-center text-[9px] text-ink-soft">Booking Reference</p>
          <p className="text-center text-[18px] font-bold text-ink">{t.reference}</p>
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
