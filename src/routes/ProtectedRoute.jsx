import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoadingState } from "../components/ui";
import { HOME_BY_ROLE } from "../lib/constants";

// Hiding a screen is not security (the backend checks every request), but it keeps people on the right pages.
export function ProtectedRoute({ roles, loginPath = "/login" }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <LoadingState label="Checking your login" />;
  if (status !== "authenticated") return <Navigate to={loginPath} replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={HOME_BY_ROLE[user.role] || "/"} replace />;
  return <Outlet />;
}
