// SAMPLE CONTENT so the screens look like the Figma design before the backend endpoints exist.
// It only shows when VITE_USE_SAMPLE_DATA=true in .env. Set it to false (or delete this folder) when pages are connected to the API.
export const USE_SAMPLE = import.meta.env.VITE_USE_SAMPLE_DATA === "true";

export const routesSample = [
  { id: "a", badge: "Route A", color: "#056369", from: "North Campus", to: "Main Gate", departs: "9:00 AM", arrives: "9:20 AM" },
  { id: "b", badge: "Route B", color: "#f4b400", from: "Science Block", to: "Library", departs: "9:15 AM", arrives: "9:40 AM" },
  { id: "c", badge: "Route C", color: "#004cff", from: "Senate Building", to: "Main Gate", departs: "9:30 AM", arrives: "9:55 AM" },
  { id: "d", badge: "Route D", color: "#ff0004", from: "Hostel", to: "Main Gate", departs: "10:00 AM", arrives: "10:20 AM" },
];

export const routeDetailsSample = {
  id: "a", badge: "Route A", color: "#056369", from: "North Campus", to: "Main Gate",
  status: "ACTIVE", description: "Main campus loop through the north gate, every 20 minutes.",
  stops: [
    { id: 1, name: "North Campus", sequence: 1, pickup: true, dropoff: false },
    { id: 2, name: "Faculty of Science", sequence: 2, pickup: true, dropoff: true },
    { id: 3, name: "Library", sequence: 3, pickup: true, dropoff: true },
    { id: 4, name: "Main Gate", sequence: 4, pickup: false, dropoff: true },
  ],
  departures: [
    { id: 1, time: "9:00 AM", arrives: "9:20 AM", seats: 6, status: "SCHEDULED" },
    { id: 2, time: "11:00 AM", arrives: "11:20 AM", seats: 9, status: "SCHEDULED" },
  ],
};

export const confirmRideSample = {
  id: 1, shuttle: "Shuttle 04", from: "Main Gate", to: "College of Science",
  status: "On Time", seats: "6 of 12 seats", route: "Route 2",
  departs: "8:00 AM", arrives: "8:12 AM", capacity: 12, available: 6,
};

export const studentBookingsSample = [
  { id: 1, status: "CONFIRMED", ref: "CR-458729", date: "Mon, 16 Nov 2026 · 9:00AM", route: "North Campus → Main Gate", shuttle: "CFR-03" },
  { id: 2, status: "COMPLETED", ref: "CR-458728", date: "Fri, 13 Nov 2026 · 4:00PM", route: "Main Gate → Hostel", shuttle: "CFR-01" },
  { id: 3, status: "CANCELLED", ref: "CR-458727", date: "Thu, 12 Nov 2026 · 7:00PM", route: "Faculty → Main Gate", shuttle: "CFR-02" },
];

export const ticketSample = {
  reference: "CR-458729",
  route: "North Campus → Main Gate",
  when: "Mon, 16 Nov 2026  9:00AM",
  shuttle: "CFR-03",
  total: "₦550.00",
  passenger: "1 Student",
};

export const shuttlesSample = [
  { id: 1, name: "Shuttle 001", active: true, capacity: 45 },
  { id: 2, name: "Shuttle 002", active: true, capacity: 50 },
  { id: 3, name: "Shuttle 003", active: true, capacity: 50 },
  { id: 4, name: "Shuttle 004", active: true, capacity: 45 },
  { id: 5, name: "Shuttle 005", active: false, capacity: 40 },
  { id: 6, name: "Shuttle 006", active: true, capacity: 50 },
];

export const adminBookingsSample = [
  { id: 1, status: "Upcoming", ref: "BK-2025-0897", date: "Mon, Nov 23, 2026 • 8:00AM", route: "Main Gate → Library", pax: "1 Student" },
  { id: 2, status: "Completed", ref: "BK-2025-0896", date: "Fri, Nov 20, 2026 • 4:00PM", route: "Main Gate → Hostel", pax: "1 Student" },
  { id: 3, status: "Cancelled", ref: "BK-2025-0895", date: "Fri, Nov 20, 2026 • 7:00PM", route: "Faculty → Main Gate", pax: "1 Student" },
  { id: 4, status: "Upcoming", ref: "BK-2025-0897", date: "Tue, Nov 24, 2026 • 10:00AM", route: "Main Gate → Senate Building", pax: "1 Student" },
];

export const usersSample = [
  { id: 1, name: "Adeola James", matric: "MAT12345", initials: "AJ" },
  { id: 2, name: "Blessing Micheal", matric: "MAT12346", initials: "BM" },
  { id: 3, name: "David Okafor", matric: "MAT12347", initials: "DO" },
  { id: 4, name: "Emeka Samuel", matric: "MAT12348", initials: "ES" },
  { id: 5, name: "Ifeoma Uche", matric: "MAT12349", initials: "IU" },
];

export const analyticsSample = {
  totalRides: "1,248", ridesChange: "12%", activeUsers: "8,750", usersChange: "8%",
  trend: [520, 760, 700, 900, 760, 1000, 1180],
  days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  topRoutes: [{ name: "Main Gate → Library", pct: 32 }, { name: "Hostel → Main Gate", pct: 28 }],
};

export const dashboardSample = {
  stats: [
    { label: "Active Shuttles", value: "12", icon: "bus" }, { label: "Active Shuttles", value: "12", icon: "bus" },
    { label: "Students", value: "8,750", icon: "users" }, { label: "On-Time Rate", value: "98%", icon: "check" },
  ],
  activity: [{ id: 1, text: "New booking received", time: "2 min ago" }],
};

export const driverTripsSample = [
  { id: 1, status: "Completed", route: "North Campus → Main Gate", when: "Today, 9:45 AM - 9:52 AM", pax: "12 Passengers" },
  { id: 2, status: "Upcoming", route: "Main Library → Cafeteria", when: "Today, 11:45 AM", pax: "10 Passengers" },
  { id: 3, status: "Upcoming", route: "Main Gate → Sports Complex", when: "Today, 1:00 PM", pax: "11 Passengers" },
  { id: 4, status: "Cancelled", route: "Hostel → Main Gate", when: "Today, 4:00 PM", pax: "6 Passengers" },
];

export const driverScheduleSample = [
  { time: "8:30 AM", route: "Main Gate → Library", seats: 12 },
  { time: "9:45 AM", route: "Main Gate → Library", seats: 12, current: true },
  { time: "11:00 AM", route: "Main Library → Cafeteria", seats: 15 },
  { time: "1:00 PM", route: "Main Gate → Sports Complex", seats: 18 },
  { time: "2:00 PM", route: "Main Gate → Library", seats: 12 },
  { time: "2:45 PM", route: "Mall → Hostel", seats: 10 },
];

export const driverProfileSample = { name: "John Doe", driverId: "DRV-1024", vehicle: "Toyota Hiace - LAG123XY" };

export const driverHomeSample = {
  name: "John Doe",
  vehicle: "Toyota Hiace · LAG123XY",
  capacity: 12,
  next: { id: 1, route: "North Campus → Main Gate", departs: "9:45 AM", arrives: "9:52 AM", seats: "12 seats", status: "Upcoming" },
  later: [
    { id: 2, route: "Main Library → Cafeteria", departs: "11:45 AM", seats: "10 seats", status: "Upcoming" },
    { id: 3, route: "Main Gate → Sports Complex", departs: "1:00 PM", seats: "11 seats", status: "Upcoming" },
  ],
};

export const driverTripSample = {
  id: 1, route: "North Campus → Main Gate", status: "Upcoming",
  departs: "Today, 9:45 AM", arrives: "9:52 AM", vehicle: "LAG-123-XY", driver: "John Doe",
  seats: "12 seats", capacity: 12,
  stops: [
    { id: 1, name: "North Campus", sequence: 1 },
    { id: 2, name: "Faculty of Science", sequence: 2 },
    { id: 3, name: "Library", sequence: 3 },
    { id: 4, name: "Main Gate", sequence: 4 },
  ],
};


export const studentHomeSample = { nearbyMinutes: 5 };
export const liveTripSample = { minutes: 2, stop: "Main Gate" };
export const trackingSample = { shuttle: "Shuttle 001", status: "On Route", nextStop: "Library", eta: "5 min" };
