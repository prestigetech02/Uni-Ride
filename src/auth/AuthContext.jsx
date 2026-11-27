import { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as authApi from "../api/auth";
import { tokenStore } from "../api/client";

const AuthContext = createContext(null);

/** Normalise the user object across possible backend shapes. */
function normalizeUser(raw = {}) {
  const data = raw?.user ?? raw?.data ?? raw ?? {};
  return {
    id: data.id ?? data.pk ?? null,
    username: data.username ?? "",
    email: data.email ?? "",
    firstName: data.first_name ?? data.first_name ?? data.firstName ?? "",
    lastName: data.last_name ?? data.lastName ?? "",
    fullName:
      [data.first_name ?? data.firstName, data.last_name ?? data.lastName]
        .filter(Boolean)
        .join(" ") || data.full_name || data.username || "",
    role: String(data.role ?? data.user_type ?? "STUDENT").toUpperCase(),
    phone: data.phone ?? data.phone_number ?? "",
    matricNumber: data.matric_number ?? data.student_id ?? "",
    raw: data,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitialized, setInitialized] = useState(false);

  // On first load: if we still hold a token, restore the session from /auth/me/.
  useEffect(() => {
    let cancelled = false;

    async function restore() {
      if (!tokenStore.access) {
        setInitialized(true);
        return;
      }
      try {
        const me = await authApi.getMe();
        if (!cancelled) setUser(normalizeUser(me));
      } catch {
        // Invalid / expired session — tokens were already cleared by client.js.
        setUser(null);
      } finally {
        if (!cancelled) setInitialized(true);
      }
    }

    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  // Session-expired events fired by the API client after a failed refresh.
  useEffect(() => {
    function onExpired() {
      setUser(null);
    }
    window.addEventListener("uniride:session-expired", onExpired);
    return () => window.removeEventListener("uniride:session-expired", onExpired);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isInitialized,
      isAuthenticated: Boolean(user),

      async login(credentials) {
        const { user: inlineUser } = await authApi.login(credentials);
        // /auth/me/ is the source of truth for role & profile fields.
        let profile = inlineUser;
        try {
          profile = await authApi.getMe();
        } catch {
          // fall back to the inline user object if /me/ is unavailable
        }
        const normalized = normalizeUser(profile);
        setUser(normalized);
        return normalized;
      },

      async register(payload) {
        return authApi.register(payload);
      },

      async logout() {
        await authApi.logout();
        setUser(null);
      },
    }),
    [user, isInitialized],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Access auth state anywhere: const { user, login, logout } = useAuth(); */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an <AuthProvider>.");
  }
  return context;
}

export default AuthContext;
