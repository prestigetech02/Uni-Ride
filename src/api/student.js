import api from "./client";

// Endpoints used by student screens. Paths and fields come from the live OpenAPI
// schema (see API_MAPPING.md). Do not add fields the schema does not expose.
const data = (res) => res.data;

export const studentApi = {
  me: () => api.get("/auth/me/").then(data),
  universities: () => api.get("/universities/").then(data),

  // Catalog
  routes: () => api.get("/routes/routes/").then(data),
  route: (id) => api.get(`/routes/routes/${id}/`).then(data),
  stops: () => api.get("/routes/stops/").then(data),

  // Trips (the contract's /student/trips/ does not exist; the real path is /trips/)
  trips: () => api.get("/trips/").then(data),
  trip: (id) => api.get(`/trips/${id}/`).then(data),

  // Bookings
  bookings: () => api.get("/bookings/").then(data),
  booking: (id) => api.get(`/bookings/${id}/`).then(data),
  // UNVERIFIED payload: the schema documents Booking with every field read-only,
  // so the writable create field is not published. See API_MAPPING.md §3.1.
  createBooking: (payload) => api.post("/bookings/", payload).then(data),
  cancelBooking: (id) => api.post(`/bookings/${id}/cancel/`, {}).then(data),

  // Tickets: the backend issues the ticket and the qr_token. The UI renders that
  // token; it never makes one up. GET /tickets/{id}/qr_code/ returns the image.
  tickets: () => api.get("/tickets/").then(data),
  ticket: (id) => api.get(`/tickets/${id}/`).then(data),
  ticketQrCode: (id) => api.get(`/tickets/${id}/qr_code/`).then(data),
  verifyTicket: (payload) => api.post("/tickets/verify/", payload).then(data),
};
