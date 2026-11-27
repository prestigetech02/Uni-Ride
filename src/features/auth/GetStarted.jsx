import { Link } from "react-router-dom";
import { BusFront, ChevronRight, GraduationCap } from "lucide-react";
import { AuthHeading, AuthScreen } from "./AuthParts";

const roles = [
  { to: "/login", icon: GraduationCap, color: "bg-blue-500", title: "Student", text: "Book rides, view schedules, get your digital ticket." },
  { to: "/driver/login", icon: BusFront, color: "bg-accent", title: "Driver", text: "View assigned trips, scan QR, manage your schedule." },
];

export default function GetStarted() {
  return (
    <AuthScreen>
      <AuthHeading title="Welcome!" subtitle="Choose your role to get started" className="mb-8 mt-[60px] [@media(max-height:800px)]:mt-4" />
      <div className="flex flex-col gap-4">
        {roles.map(({ to, icon: Icon, color, title, text }) => (
          <Link key={title} to={to} className="flex items-center gap-4 rounded-xl border border-line bg-white p-4 shadow-sm hover:border-primary">
            <span className={`flex size-14 shrink-0 items-center justify-center rounded-full text-white ${color}`}>
              <Icon className="size-7" aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block text-lg font-bold text-ink">{title}</span>
              <span className="block text-sm text-ink">{text}</span>
            </span>
            <ChevronRight className="size-5 text-ink" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </AuthScreen>
  );
}
