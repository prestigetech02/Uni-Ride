// Every screen in the Figma file, in link order. Screens in App's `built` map render;
// the rest show the NotBuilt placeholder with their Figma id so they are easy to find.
export const pendingScreens = {
  student: [
    { path: "", title: "Student home dashboard", node: "135:354" },
    { path: "book", title: "Confirm ride (booking)", node: "152:854" },
    { path: "payment", title: "Payment method", node: "159:970" },
    { path: "processing", title: "Processing payment", node: "160:1086" },
    { path: "booking-success", title: "Payment successful", node: "170:1124" },
    { path: "ticket", title: "Ticket", node: "176:120" },
    { path: "routes", title: "Routes and schedules", node: "178:477" },
    { path: "routes/:routeId", title: "Route details and map", node: "179:607" },
    { path: "track", title: "Track shuttle", node: "183:719" },
    { path: "bookings", title: "My bookings", node: "185:811" },
    { path: "profile", title: "Profile", node: "186:1022" },
  ],
  driver: [
    { path: "", title: "Driver portal", node: "215:695" },
    { path: "trips", title: "My trips", node: "215:548" },
    { path: "trips/:tripId", title: "Trip details", node: "210:397" },
    { path: "live", title: "Live trip", node: "211:490" },
    { path: "schedule", title: "Schedule", node: "215:978" },
    { path: "profile", title: "Profile", node: "218:1145" },
    { path: "support", title: "Support", node: "222:1315" },
  ],
  admin: [
    { path: "", title: "Admin dashboard", node: "261:560" },
    { path: "tracking", title: "Live shuttle tracking", node: "261:735" },
    { path: "analytics", title: "Analytics and reports", node: "261:798" },
    { path: "bookings", title: "View bookings", node: "261:904" },
    { path: "shuttles", title: "Manage shuttles", node: "261:1091" },
    { path: "users", title: "Manage users", node: "261:1304" },
    { path: "settings", title: "Admin settings", node: "262:1560" },
    { path: "more", title: "More (menu to users, settings, tracking)", node: "261:560" },
  ],
};
