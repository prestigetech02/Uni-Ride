// Backend dev confirmed: JWT bearer token (access + refresh).
// localStorage is simple but readable by any script on the page. If the team wants safer storage, change only this file.
const KEY = "cflux_tokens";

export const tokenStore = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || null;
    } catch {
      return null;
    }
  },
  set(tokens) {
    localStorage.setItem(KEY, JSON.stringify(tokens));
  },
  clear() {
    localStorage.removeItem(KEY);
  },
};
