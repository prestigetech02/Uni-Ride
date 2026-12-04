import axios from "axios";
import { API_BASE_URL } from "../lib/constants";
import { tokenStore } from "./tokenStore";

if (!API_BASE_URL) {
  console.error("VITE_API_BASE_URL is missing. Copy .env.example to .env and restart the dev server.");
}

const api = axios.create({ baseURL: API_BASE_URL });

// Attach the access token to every request.
api.interceptors.request.use((config) => {
  const tokens = tokenStore.get();
  if (tokens?.access) config.headers.Authorization = `Bearer ${tokens.access}`;
  return config;
});

// Turn any failure into { status, code, message, details } so screens handle one shape.
// The contract says errors look like { error: { code, message, details } }, but Django REST Framework
// can also send { detail: "..." } or { field: ["..."] }, so all three are handled.
export function normalizeApiError(err) {
  if (!err.response) {
    // Show which address failed while developing. It answers "is it wired to the API
    // or is the API down?" without opening the network tab.
    const tried = import.meta.env.DEV && API_BASE_URL ? ` (tried ${API_BASE_URL})` : "";
    return { status: 0, code: "NETWORK_ERROR", message: `Can't reach the server${tried}. Check your connection and try again.` };
  }
  const { status, data } = err.response;
  if (data?.error?.message) return { status, ...data.error };
  if (typeof data?.detail === "string") return { status, code: "ERROR", message: data.detail };
  if (data && typeof data === "object") {
    const details = {};
    for (const [key, value] of Object.entries(data)) details[key] = Array.isArray(value) ? value.map(String) : [String(value)];
    const first = Object.values(details)[0]?.[0];
    return { status, code: "VALIDATION_ERROR", message: first || "Please check the details and try again.", details };
  }
  return { status, code: "ERROR", message: "Something went wrong. Try again." };
}

// If the access token has expired, get a new one once and repeat the request.
let refreshing = null;
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const tokens = tokenStore.get();
    const isAuthCall = original?.url?.includes("/auth/login/") || original?.url?.includes("/auth/token/refresh/");

    if (error.response?.status === 401 && tokens?.refresh && !original._retry && !isAuthCall) {
      original._retry = true;
      try {
        refreshing = refreshing || axios.post(`${API_BASE_URL}/auth/token/refresh/`, { refresh: tokens.refresh });
        const { data } = await refreshing;
        tokenStore.set({ ...tokens, access: data.access, ...(data.refresh ? { refresh: data.refresh } : {}) });
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        tokenStore.clear();
        window.dispatchEvent(new Event("cflux:session-expired"));
      } finally {
        refreshing = null;
      }
    }
    return Promise.reject(normalizeApiError(error));
  }
);

export default api;
