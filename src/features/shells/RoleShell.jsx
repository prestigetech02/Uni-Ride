import { NavLink, Outlet } from "react-router-dom";
import { BarChart3, BusFront, Home, MapPin, Menu, Route, Ticket, UserRound } from "lucide-react";
import { cn } from "../../components/ui";

// Tabs read from the Figma screens. TODO(figma): the student Home tab destination and driver Home screen are not built yet.
export const tabsByArea = {
  student: [
    { to: "/student", label: "Home", icon: Home, end: true },
    { to: "/student/bookings", label: "Bookings", icon: Ticket },
    { to: "/student/routes", label: "Routes", icon: Route },
    { to: "/student/profile", label: "Profile", icon: UserRound },
  ],
  driver: [
    { to: "/driver", label: "Home", icon: Home, end: true },
    { to: "/driver/trips", label: "Trips", icon: MapPin },
    { to: "/driver/live", label: "Map", icon: Route },
    { to: "/driver/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { to: "/admin", label: "Home", icon: Home, end: true },
    { to: "/admin/shuttles", label: "Shuttles", icon: BusFront },
    { to: "/admin/bookings", label: "Bookings", icon: Ticket },
    { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/admin/more", label: "More", icon: Menu },
  ],
};

export function RoleShell({ area }) {
  const tabs = tabsByArea[area];
  return (
    <div className="min-h-dvh">
      <Outlet />
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 h-[73px] border-t border-black/10 bg-white">
        <div className="mx-auto flex h-full w-full max-w-[440px] items-start justify-around px-4 pt-2">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => cn("flex min-w-14 flex-col items-center gap-[3px] text-xs tracking-[0.4px]", isActive ? "text-primary" : "text-[#616161]")}
          >
            <Icon className="size-6" strokeWidth={1.8} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
        </div>
      </nav>
    </div>
  );
}
