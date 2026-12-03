import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoadingState } from "../components/ui";
import { HOME_BY_ROLE } from "../lib/constants";

// Preview mode: lets you open every screen without logging in, so you can look at the design before the backend works.
// It needs VITE_SKIP_LOGIN=true in .env. Allowed in dev, and in a build only while
// sample data is on (a demo build). A live build with sample data off always requires login.
const PREVIEW =
  import.meta.env.VITE_SKIP_LOGIN === "true" &&
  (import.meta.env.DEV || import.meta.env.VITE_USE_SAMPLE_DATA === "true");

// Hiding a screen is not security (the backend checks every request), but it keeps people on the right pages.
export function ProtectedRoute({ roles, loginPath = "/login" }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (PREVIEW) return <Outlet />;
  if (status === "loading") return <LoadingState label="Checking your login" />;
  if (status !== "authenticated") return <Navigate to={loginPath} replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={HOME_BY_ROLE[user.role] || "/"} replace />;
  return <Outlet />;
}
