// Values come from the backend contract. Use these for logic, never the message text.
export const ROLES = {
  STUDENT: "STUDENT",
  DRIVER: "DRIVER",
  TRANSPORT_ADMIN: "TRANSPORT_ADMIN",
  MAIN_ADMIN: "MAIN_ADMIN",
};

// Where each role lands after login.
export const HOME_BY_ROLE = {
  STUDENT: "/student",
  DRIVER: "/driver",
  TRANSPORT_ADMIN: "/admin",
  MAIN_ADMIN: "/admin",
};

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
