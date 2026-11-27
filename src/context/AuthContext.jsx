import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/auth";
import { tokenStore } from "../api/tokenStore";

const AuthContext = createContext(null);

// status: "loading" (checking saved login), "authenticated", "anonymous"
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(tokenStore.get() ? "loading" : "anonymous");

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setStatus("anonymous");
  }, []);

  // On first load, if a token is saved, ask the backend who this is. The role always comes from the backend.
  useEffect(() => {
    if (!tokenStore.get()) return;
    authApi
      .me()
      .then((me) => {
        setUser(me);
        setStatus("authenticated");
      })
      .catch(clearSession);
  }, [clearSession]);

  useEffect(() => {
    window.addEventListener("cflux:session-expired", clearSession);
    return () => window.removeEventListener("cflux:session-expired", clearSession);
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const { tokens, user: loginUser } = await authApi.login(credentials);
    tokenStore.set(tokens);
    const me = loginUser?.role ? loginUser : await authApi.me();
    setUser(me);
    setStatus("authenticated");
    return me;
  }, []);

  const logout = useCallback(async () => {
    const refresh = tokenStore.get()?.refresh;
    try {
      if (refresh) await authApi.logout(refresh);
    } catch {
      // Even if the server call fails, the person must be logged out here.
    }
    clearSession();
  }, [clearSession]);

  const value = useMemo(() => ({ user, status, login, logout }), [user, status, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
