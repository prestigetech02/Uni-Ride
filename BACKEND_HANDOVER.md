# CFluxShuttle — what the frontend needs from the backend

Prepared 2026-12-04. The frontend is built against the Swagger at
`/api/docs/` (read 2026-12-03). Everything below is something **only the
backend team can provide** — the screens and the API layer are already written.

---

## 1. Blocking — needed before the live connection can be finished

### 1.1 A backend that stays reachable

The quick tunnel URL dies whenever the dev machine sleeps or `cloudflared`
restarts, and the URL changes each time. That is why live testing keeps
stopping. We need one of:

- a deployed instance with a **stable URL** (Render / Railway / Fly / a VPS +
  Postgres), or
- a tunnel that is **kept running** on a machine that does not sleep.

Also needed on that instance: `CORS_ALLOWED_ORIGINS` for the frontend origin,
`DEBUG=False`, and `ALLOWED_HOSTS` set to the domain.

### 1.2 Four contracts Swagger does not publish

These are the only places where the frontend would otherwise be guessing.

| Call | What we need to know |
|---|---|
| `POST /bookings/` | `BookingCreate` shows every field as read-only. Which fields are **writable**? Is it `trip_id` or `trip`? Does it take a **seat**, or does the backend assign one? Does it take passenger count? |
| `POST /trips/{id}/change-status/` | The docs show the full `Trip` object, which has no writable `status`. Is the body `{ "status": "BOARDING" }`, or something else? |
| `POST /tickets/verify/` | Request body and response shape (what is returned on valid / already used / cancelled?). |
| `GET /tickets/{id}/qr_code/` | An image (`image/png`) or JSON containing the data? If JSON, which field? |

### 1.3 Seed data

Live mode currently shows empty screens because the database has no rows.
Please seed, at minimum:

- 1 university
- 2 routes, each with 3–4 stops (`sequence`, pickup/drop-off flags)
- 2 vehicles
- 1 driver assigned to a trip
- 3 trips (one `SCHEDULED`, one `BOARDING`, one `COMPLETED`)
- 1 booking + its ticket

### 1.4 Test accounts

One student, one driver, one transport admin. Send the passwords privately —
never in the repo, a ticket comment or a screenshot.

### 1.5 Two behaviours to confirm

- **Lists:** are `GET /trips/`, `/bookings/`, `/routes/routes/`, `/vehicles/vehicles/`
  plain arrays, or paginated (`{count, results}`)? The frontend assumes arrays.
- **Errors:** we handle `403 {"detail": "..."}`. What does a `409` return
  (e.g. booking a full trip)? Same shape?

---

## 2. Not blocking — can follow after the demo

These have **no endpoint at all today**. Each screen says so plainly instead of
failing. In rough priority order:

1. **Payments / wallet** — no fare field anywhere, no payment init/verify, no
   wallet. Needs a provider decision (Paystack/Flutterwave) and a fare model.
   This is the only item that changes the booking flow.
2. **GPS / live location** — decision first: driver's phone or vehicle tracker?
   Then a location write + read per trip.
3. **Password reset + email verification** — needs a mail provider.
4. **Notifications** — in-app, email or push?
5. **Students list** (`GET /students/`) for the admin area.
6. **Reports / analytics summary** (`GET /reports/...`) — currently summed in
   the browser.
7. **Profile update** (`PATCH /auth/me/` or similar) — the "Edit profile"
   button is disabled until this exists.

---

## 3. What is already done and verified

- Auth (`login`, `me`, refresh, logout, register, drivers)
- Trips, bookings, routes, stops, vehicles, vehicle assignments, universities
- Tickets: list, detail, `qr_code`, `verify` — the QR renders the backend
  `qr_token`, never an invented value
- Booking cancel, trip change-status, admin create/edit/delete
- Loading / empty / error / permission states on every screen

The app runs today with `VITE_USE_SAMPLE_DATA=true` and makes **zero** API
calls, so a backend that is off does not block the demo.
