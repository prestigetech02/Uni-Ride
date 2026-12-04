import api from "./client";

// Verified against the live schema (2026-11-28). login/register/me/refresh/logout
// exist. The OTP and password-reset paths DO NOT exist on this backend (404), so
// screens must show a clear message instead of pretending they worked.
export const authApi = {
  async login({ username, password }) {
    // POST /auth/login/ returns { access, refresh } only — no user object.
    const { data } = await api.post("/auth/login/", { username, password });
    return { tokens: { access: data.access, refresh: data.refresh }, user: null };
  },

  async register(payload) {
    // StudentRegistration: username, email, password, password_confirm required;
    // first_name, last_name, phone_number, university optional.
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

  // --- Not implemented by this backend (schema has no such paths) ---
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
