import { Link } from "react-router-dom";

// Developer page at /screens: a link to every screen. Only exists while running `npm run dev`.
// "not built" screens open a placeholder with their Figma frame id.
const groups = [
  { title: "Sign in and start", links: [
    ["/", "Landing"], ["/get-started", "Get started (choose role)"], ["/login", "Student login"], ["/driver/login", "Driver login"],
    ["/admin/login", "Admin sign in"], ["/signup", "Sign up"], ["/forgot-password", "Reset password"],
    ["/success?type=account", "Success: account created"], ["/success?type=password", "Success: password changed"], ["/support", "Support"],
  ] },
  { title: "Student (needs preview mode or login)", links: [
    ["/student", "Home"], ["/student/routes", "Routes & schedule"], ["/student/payment", "Payment method"], ["/student/payment/bank", "Bank transfer"],
    ["/student/processing", "Processing payment"], ["/student/booking-success", "Payment successful"], ["/student/ticket", "My ticket"],
    ["/student/bookings", "My bookings", true], ["/student/profile", "Profile", true], ["/student/book", "Confirm ride", true],
    ["/student/routes/a", "Route details (map)", true], ["/student/track", "Track shuttle (map)", true],
  ] },
  { title: "Driver", links: [
    ["/driver", "Driver home", true], ["/driver/trips", "My trips"], ["/driver/trips/1", "Trip details", true], ["/driver/live", "Live trip (map)"],
    ["/driver/schedule", "Schedule"], ["/driver/profile", "Profile & settings"], ["/driver/support", "Support"],
  ] },
  { title: "Admin", links: [
    ["/admin", "Dashboard"], ["/admin/shuttles", "Manage shuttles"], ["/admin/bookings", "Bookings"], ["/admin/analytics", "Analytics"],
    ["/admin/users", "Manage users"], ["/admin/settings", "Settings"], ["/admin/more", "More menu"], ["/admin/tracking", "Live tracking (map)"],
  ] },
];

export default function ScreenIndex() {
  const preview = import.meta.env.VITE_SKIP_LOGIN === "true";
  return (
    <main className="mx-auto max-w-[640px] p-6">
      <h1 className="text-2xl font-bold">All screens</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {preview
          ? "Preview mode is on: student, driver and admin screens open without logging in."
          : "Preview mode is off. Add VITE_SKIP_LOGIN=true to .env and restart to open the student, driver and admin screens without logging in."}
      </p>
      {groups.map((g) => (
        <section key={g.title} className="mt-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-primary">{g.title}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {g.links.map(([to, label, pending]) => (
              <li key={to}>
                <Link to={to} className="flex items-center justify-between rounded-lg border border-black/10 bg-white px-3 py-2 text-sm hover:border-primary">
                  <span>{label}</span>
                  {pending && <span className="rounded bg-warn-soft px-1.5 text-[10px] text-warn">not built</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
