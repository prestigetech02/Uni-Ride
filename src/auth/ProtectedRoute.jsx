import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

/** Where each role lands after login (and when it hits a wrong URL). */
export const homeForRole = (role) =>
  String(role ?? "").toUpperCase() === "DRIVER" ? "/driver" : "/student";

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFFEFA]">
      <div className="flex flex-col items-center gap-4">
        <img src="/cfluxride-logo.png" alt="CFluxRide" className="h-16 w-16 animate-pulse rounded-xl" />
        <p className="text-sm font-semibold text-[#064E3B]">Loading your CFluxRide session…</p>
      </div>
    </div>
  );
}

/**
 * Route guard.
 *
 *   <Route path="/student" element={
 *     <ProtectedRoute roles={["STUDENT"]}>
 *       <StudentDashboard />
 *     </ProtectedRoute>
 *   } />
 *
 * - waits for the auth session to be restored before deciding
 * - unauthenticated users are sent to /login (remembering where they were going)
 * - authenticated users with the wrong role are sent to their own home
 */
export default function ProtectedRoute({ roles, children }) {
  const { user, isInitialized } = useAuth();
  const location = useLocation();

  if (!isInitialized) return <FullScreenLoader />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  const allowed = !roles || roles.length === 0 || roles.includes(user.role);
  if (!allowed) {
    return <Navigate to={homeForRole(user.role)} replace />;
  }

  return children;
}
