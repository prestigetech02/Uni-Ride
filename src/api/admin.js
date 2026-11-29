import api from "./client";

// Admin screens. There is no /transport-admin/* namespace in the real API: admins
// use the same flat resources as everyone else, with role permissions enforced
// by the backend.
const data = (res) => res.data;

export const adminApi = {
  me: () => api.get("/auth/me/").then(data),
  universities: () => api.get("/universities/").then(data),

  // Vehicles ("shuttles" in the UI)
  vehicles: () => api.get("/vehicles/vehicles/").then(data),
  createVehicle: (payload) => api.post("/vehicles/vehicles/", payload).then(data),
  updateVehicle: (id, payload) => api.patch(`/vehicles/vehicles/${id}/`, payload).then(data),
  deleteVehicle: (id) => api.delete(`/vehicles/vehicles/${id}/`).then(data),

  // Trips / schedules
  trips: () => api.get("/trips/").then(data),
  trip: (id) => api.get(`/trips/${id}/`).then(data),
  createTrip: (payload) => api.post("/trips/", payload).then(data),
  updateTrip: (id, payload) => api.patch(`/trips/${id}/`, payload).then(data),
  deleteTrip: (id) => api.delete(`/trips/${id}/`).then(data),
  changeTripStatus: (id, status) => api.post(`/trips/${id}/change-status/`, { status }).then(data),

  // Routes
  routes: () => api.get("/routes/routes/").then(data),
  createRoute: (payload) => api.post("/routes/routes/", payload).then(data),
  updateRoute: (id, payload) => api.patch(`/routes/routes/${id}/`, payload).then(data),

  // Bookings (admins see every booking for their university)
  bookings: () => api.get("/bookings/").then(data),

  // Users: only drivers can be listed/created. There is no students endpoint.
  drivers: () => api.get("/auth/drivers/").then(data),
  createDriver: (payload) => api.post("/auth/drivers/", payload).then(data),
};
