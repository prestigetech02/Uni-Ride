import api from "./client";

// Driver screens. Trips are the same /trips/ resource, filtered by the backend to
// the signed-in driver. There is no passenger-manifest or QR-validate endpoint.
const data = (res) => res.data;

export const driverApi = {
  me: () => api.get("/auth/me/").then(data),
  trips: () => api.get("/trips/").then(data),
  trip: (id) => api.get(`/trips/${id}/`).then(data),
  assignments: () => api.get("/vehicles/vehicle-assignments/").then(data),

  // UNVERIFIED body: the schema documents change-status with the full Trip body,
  // which has no writable `status`. See API_MAPPING.md §3.2.
  changeStatus: (id, status) => api.post(`/trips/${id}/change-status/`, { status }).then(data),
};
