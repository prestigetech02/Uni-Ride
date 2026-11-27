import api from "./client";

// Endpoints the backend dev has confirmed: register, login, token/refresh, me, logout.
// The others (verify-email, resend-otp, password-reset) come from the contract and are not live yet.
// TODO(swagger): confirm every field name below in /api/docs/ before relying on it.
export const authApi = {
  async login({ username, password }) {
    const { data } = await api.post("/auth/login/", { username, password });
    // The contract shows { user, tokens: { access, refresh } }; plain JWT returns { access, refresh }. Accept both.
    return { tokens: data.tokens || { access: data.access, refresh: data.refresh }, user: data.user || null };
  },
  async register(payload) {
    const { data } = await api.post("/auth/register/", payload);
    return data;
  },
  async me() {
    const { data } = await api.get("/auth/me/");
    return data;
  },
  async logout(refresh) {
    await api.post("/auth/logout/", { refresh });
  },
  async verifyEmail({ email, otp }) {
    const { data } = await api.post("/auth/verify-email/", { email, otp });
    return data;
  },
  async resendOtp({ email }) {
    const { data } = await api.post("/auth/resend-otp/", { email });
    return data;
  },
  async requestPasswordReset({ email }) {
    const { data } = await api.post("/auth/password-reset/", { email });
    return data;
  },
  async confirmPasswordReset({ email, otp, new_password }) {
    const { data } = await api.post("/auth/password-reset/confirm/", { email, otp, new_password });
    return data;
  },
};
