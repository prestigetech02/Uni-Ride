import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { studentApi } from "../api/student";
import { driverApi } from "../api/driver";
import { adminApi } from "../api/admin";

// Shared query keys. Every mutation invalidates the key(s) it changes.
export const qk = {
  universities: ["universities"],
  routes: ["routes"],
  stops: ["stops"],
  trips: ["trips"],
  bookings: ["bookings"],
  tickets: ["tickets"],
  vehicles: ["vehicles"],
  drivers: ["drivers"],
  assignments: ["assignments"],
};

export function useUniversities(enabled = true) {
  return useQuery({ queryKey: qk.universities, queryFn: studentApi.universities, enabled, staleTime: 10 * 60_000 });
}

export function useRoutes(enabled = true) {
  return useQuery({ queryKey: qk.routes, queryFn: studentApi.routes, enabled });
}

export function useRoute(id) {
  return useQuery({ queryKey: [...qk.routes, id], queryFn: () => studentApi.route(id), enabled: Boolean(id) });
}

export function useStops(enabled = true) {
  return useQuery({ queryKey: qk.stops, queryFn: studentApi.stops, enabled });
}

export function useTrips(enabled = true) {
  return useQuery({ queryKey: qk.trips, queryFn: studentApi.trips, enabled });
}

export function useTrip(id) {
  return useQuery({ queryKey: [...qk.trips, id], queryFn: () => studentApi.trip(id), enabled: Boolean(id) });
}

export function useBookings(enabled = true) {
  return useQuery({ queryKey: qk.bookings, queryFn: studentApi.bookings, enabled });
}

export function useTickets(enabled = true) {
  return useQuery({ queryKey: qk.tickets, queryFn: studentApi.tickets, enabled });
}

export function useVehicles(enabled = true) {
  return useQuery({ queryKey: qk.vehicles, queryFn: adminApi.vehicles, enabled });
}

export function useDrivers(enabled = true) {
  return useQuery({ queryKey: qk.drivers, queryFn: adminApi.drivers, enabled });
}

export function useAssignments(enabled = true) {
  return useQuery({ queryKey: qk.assignments, queryFn: driverApi.assignments, enabled });
}

// ---------- Student mutations ----------
export function useCreateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => studentApi.createBooking(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.bookings });
      qc.invalidateQueries({ queryKey: qk.trips });
    },
  });
}

export function useCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => studentApi.cancelBooking(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.bookings });
      qc.invalidateQueries({ queryKey: qk.tickets });
      qc.invalidateQueries({ queryKey: qk.trips });
    },
  });
}

// ---------- Driver mutations ----------
export function useChangeTripStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => driverApi.changeStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.trips }),
  });
}

// ---------- Admin mutations ----------
export function useCreateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => adminApi.createVehicle(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.vehicles }),
  });
}

export function useUpdateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => adminApi.updateVehicle(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.vehicles }),
  });
}

export function useCreateTrip() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => adminApi.createTrip(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.trips }),
  });
}

export function useDeleteTrip() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminApi.deleteTrip(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.trips }),
  });
}

export function useAdminChangeTripStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => adminApi.changeTripStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.trips }),
  });
}

export function useCreateRoute() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => adminApi.createRoute(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.routes }),
  });
}

export function useCreateDriver() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => adminApi.createDriver(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.drivers }),
  });
}
