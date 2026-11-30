import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { ToastProvider } from "./components/ui";
import { queryClient } from "./lib/queryClient";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { ROLES } from "./lib/constants";
import { RoleShell } from "./features/shells/RoleShell";
import { pendingScreens } from "./features/pending/screens";
import NotBuilt from "./features/pending/NotBuilt";
import Landing from "./features/auth/Landing";
import GetStarted from "./features/auth/GetStarted";
import LoginPage from "./features/auth/LoginPage";
import SignUp from "./features/auth/SignUp";
import VerifyCode from "./features/auth/VerifyCode";
import ForgotPassword from "./features/auth/ForgotPassword";
import NewPassword from "./features/auth/NewPassword";
import SuccessPage from "./features/auth/SuccessPage";
import ScreenIndex from "./features/dev/ScreenIndex";
import { BankTransfer, ConfirmRide, MyBookings, MyTicket, PaymentMethod, PaymentSuccess, Processing, RouteDetails, RoutesSchedule, StudentHome, StudentProfile, TrackShuttle } from "./features/student/StudentPages";
import { AdminBookings, AdminDashboard, AdminMore, AdminSchedules, AdminSettings, Analytics, LiveTracking, ManageShuttles, ManageUsers } from "./features/admin/AdminPages";
import { DriverHome, DriverProfile, DriverSchedule, DriverTrips, LiveTrip, Support, TripDetails } from "./features/driver/DriverPages";

// Screens that are built. Anything else in pendingScreens still shows the "not built yet" placeholder.
const built = {
  student: {
    "": <StudentHome />,
    book: <ConfirmRide />,
    routes: <RoutesSchedule />,
    "routes/:routeId": <RouteDetails />,
    track: <TrackShuttle />,
    bookings: <MyBookings />,
    profile: <StudentProfile />,
    payment: <PaymentMethod />,
    "payment/bank": <BankTransfer />,
    processing: <Processing />,
    "booking-success": <PaymentSuccess />,
    ticket: <MyTicket />,
  },
  driver: {
    "": <DriverHome />,
    live: <LiveTrip />,
    trips: <DriverTrips />,
    "trips/:tripId": <TripDetails />,
    schedule: <DriverSchedule />,
    profile: <DriverProfile />,
    support: <Support />,
  },
  admin: {
    "": <AdminDashboard />,
    tracking: <LiveTracking />,
    shuttles: <ManageShuttles />,
    bookings: <AdminBookings />,
    schedules: <AdminSchedules />,
    analytics: <Analytics />,
    users: <ManageUsers />,
    settings: <AdminSettings />,
    more: <AdminMore />,
  },
};

function areaRoutes(area) {
  const pending = pendingScreens[area];
  const known = new Set(pending.map((p) => p.path));
  const extra = Object.keys(built[area]).filter((p) => !known.has(p)).map((path) => ({ path, title: path, node: "" }));
  return [...pending, ...extra].map(({ path, title, node }) => (
    <Route
      key={path || "home"}
      index={path === ""}
      path={path === "" ? undefined : path}
      element={built[area][path] || <NotBuilt title={title} node={node} />}
    />
  ));
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
    <ToastProvider>
      <BrowserRouter>
        <AuthProvider>
          {/* Backgrounds fill the screen; each screen keeps its content in a centred column no wider than the phone design (440px). */}
          <div className="min-h-dvh w-full">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/get-started" element={<GetStarted />} />
              <Route path="/login" element={<LoginPage variant="student" />} />
              <Route path="/driver/login" element={<LoginPage variant="driver" />} />
              <Route path="/admin/login" element={<LoginPage variant="admin" />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/verify" element={<VerifyCode />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/new-password" element={<NewPassword />} />
              <Route path="/success" element={<SuccessPage />} />
              <Route path="/support" element={<Support />} />
              {/* Developer-only list of every screen. Not included in built or deployed sites. */}
              {import.meta.env.DEV && <Route path="/screens" element={<ScreenIndex />} />}

              <Route element={<ProtectedRoute roles={[ROLES.STUDENT]} />}>
                <Route path="/student" element={<RoleShell area="student" />}>{areaRoutes("student")}</Route>
              </Route>
              <Route element={<ProtectedRoute roles={[ROLES.DRIVER]} loginPath="/driver/login" />}>
                <Route path="/driver" element={<RoleShell area="driver" />}>{areaRoutes("driver")}</Route>
              </Route>
              <Route element={<ProtectedRoute roles={[ROLES.TRANSPORT_ADMIN, ROLES.MAIN_ADMIN]} loginPath="/admin/login" />}>
                <Route path="/admin" element={<RoleShell area="admin" />}>{areaRoutes("admin")}</Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </AuthProvider>
      </BrowserRouter>
    </ToastProvider>
    </QueryClientProvider>
  );
}
