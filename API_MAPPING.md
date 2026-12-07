# CFluxShuttle — API mapping (screen → endpoint → fields)

Source of truth: the live OpenAPI 3.0.3 schema at
`https://circuits-brooks-considering-computing.trycloudflare.com/api/docs/`,
re-read on **2026-12-03**. The schema JSON could not be downloaded from this
machine (the tunnel does not resolve here), so the endpoints and fields below
come from the live Swagger pages captured that day; nothing is guessed.

Base URL: `VITE_API_BASE_URL` → `…trycloudflare.com/api/v1`
Auth: `Authorization: Bearer <access>` (JWT). Refresh: `POST /auth/token/refresh/`.

> ⚠️ The tunnel URL is temporary. When it changes, update `.env` and `.env.production` only.

---

## 1. Endpoints that actually exist (30 paths)

| Area | Method + path | Notes |
|---|---|---|
| Auth | `POST /auth/register/` | `StudentRegistration` |
| Auth | `POST /auth/login/` | `{ username, password }` → `{ access, refresh }` |
| Auth | `POST /auth/token/refresh/` | `{ refresh }` → `{ access }` |
| Auth | `GET /auth/me/` | `User` (role, university, is_verified) |
| Auth | `POST /auth/logout/` | `{ refresh }` (blacklist) |
| Auth | `GET/POST /auth/drivers/` | admin only (403 for student, verified) |
| Auth | `GET /auth/drivers/{id}/` | admin only |
| Catalog | `GET/POST /universities/` | public read |
| Catalog | `GET/PUT/PATCH /universities/{code}/` | `code` is the lookup key |
| Catalog | `GET/POST /routes/routes/` | `Route` (nested `stops[]`) |
| Catalog | `GET/PUT/PATCH/DELETE /routes/routes/{id}/` | |
| Catalog | `GET/POST /routes/stops/` | `Stop` |
| Catalog | `GET/PUT/PATCH/DELETE /routes/stops/{id}/` | |
| Trips | `GET/POST /trips/` | `Trip` |
| Trips | `GET/PUT/PATCH/DELETE /trips/{id}/` | |
| Trips | `POST /trips/{id}/change-status/` | body documented as `Trip` — real field not documented |
| Bookings | `GET/POST /bookings/` | `Booking` |
| Bookings | `GET /bookings/{id}/` | |
| Bookings | `POST /bookings/{id}/cancel/` | body documented as `Booking` |
| Tickets | `GET /tickets/` | `Ticket` — the student's issued tickets |
| Tickets | `GET /tickets/{id}/` | |
| Tickets | `GET /tickets/{id}/qr_code/` | backend-rendered QR image |
| Tickets | `POST /tickets/verify/` | driver/admin boarding check |
| Vehicles | `GET/POST /vehicles/vehicles/` | `Vehicle` |
| Vehicles | `GET/PUT/PATCH/DELETE /vehicles/vehicles/{id}/` | |
| Vehicles | `GET/POST /vehicles/vehicle-assignments/` | `VehicleAssignment` |
| Vehicles | `GET /vehicles/vehicle-assignments/{id}/` | |
| Vehicles | `POST /vehicles/vehicle-assignments/{id}/end_assignment/` | |
| Incidents | `GET/POST /incidents/`, `GET/PATCH /incidents/{id}/` | out of scope for this build |

**There are no other endpoints.** Anything not in this table is unavailable.

### Enums (use these for logic, never label text)

```
RoleEnum                     STUDENT | DRIVER | TRANSPORT_ADMIN | MAIN_ADMIN
StatusF08Enum                ACTIVE | INACTIVE | SUSPENDED          (universities, routes)
TripStatusEnum               SCHEDULED | BOARDING | IN_PROGRESS | COMPLETED | CANCELLED
BookingStatusEnum            CONFIRMED | CANCELLED | COMPLETED | NO_SHOW
VehicleTypeEnum              BUS | MINIBUS | VAN | CAR
VehicleStatusEnum            ACTIVE | INACTIVE | MAINTENANCE | SUSPENDED
VehicleAssignmentStatusEnum  ACTIVE | INACTIVE
TicketStatusEnum             ACTIVE | USED | CANCELLED | EXPIRED
```

---

## 2. Screen → endpoint → fields

`—` = the backend has no field/endpoint for that column. Every screen is now
built; the seven that were placeholders follow the wireframe layouts the client
approved on 2026-11-30, so their colours/spacing still need a hi-fi Figma check.

### Auth

| Screen | Call | Fields used |
|---|---|---|
| Login (student/driver/admin) | `POST /auth/login/` → `GET /auth/me/` | send `username`, `password`; read `access`, `refresh`; role from `me.role` |
| Sign up | `GET /universities/` then `POST /auth/register/` | send `username`, `email`, `password`, `password_confirm`, `first_name`, `last_name`, `university`; response `id…university` |
| Verify code | ❌ no endpoint | schema only exposes `User.is_verified`; `/auth/verify-email/` and `/auth/resend-otp/` **404** |
| Forgot / new password | ❌ no endpoint | `/auth/password-reset/…` **404** |
| Session restore | `GET /auth/me/` | `id, username, email, first_name, last_name, phone_number, role, university, university_name, is_verified, created_at` |
| Logout | `POST /auth/logout/` | `refresh` |

### Student

| Screen | Call | Fields used |
|---|---|---|
| Student home | `GET /trips/` + `GET /auth/me/` | `route_name, departure_time, arrival_time, available_seats, status, vehicle_registration`; user `first_name, university_name` |
| Routes & schedule | `GET /routes/routes/` + `GET /trips/` | route `id, name, code, description, status, stops[]`; trip `route_id, departure_time, arrival_time, status` |
| Route details & map | `GET /routes/routes/{id}/` + `GET /trips/` | route `name, code, description, status, stops[]` (`name, sequence, is_pickup_point, is_dropoff_point`); departures filtered by `route_id`; map is illustrative (no coordinates endpoint) |
| Confirm ride | `GET /trips/` | `vehicle_registration, route_name, departure_time, arrival_time, available_seats, status`; **seat pick is UI-only** because `POST /bookings/` has no seat field (see §3.1) |
| Payment method / bank / processing | ❌ no endpoint | no fare field anywhere; no payment init/verify |
| Payment successful | ❌ no endpoint | no payment status; only `Booking.status` |
| My ticket | `GET /tickets/` (+ `/{id}/`, `/{id}/qr_code/`) | `ticket_number, qr_token, booking_reference, route_name, departure_time, vehicle_registration, driver_username, status`; the QR renders the backend `qr_token` — never a made-up value. Falls back to the booking reference (no QR) only if no ticket was issued |
| My bookings | `GET /bookings/` | `booking_reference, route_name, vehicle_registration, driver_username, status, booked_at, cancelled_at`; tabs are enum values (see §3.4) |
| Track shuttle | `GET /trips/` | next non-finished trip: `vehicle_registration, status, route_name, departure_time`; ❌ no GPS/location endpoint, so the map is illustrative and the screen says so |
| Profile | `GET /auth/me/` | `first_name, last_name, username, email, university_name, role`; ❌ no PATCH profile endpoint, so editing is disabled with an explanation |

### Driver

| Screen | Call | Fields used |
|---|---|---|
| Driver home | `GET /trips/` + `GET /vehicles/vehicle-assignments/` | today's trips (`route_name, departure_time, arrival_time, available_seats, status`); vehicle `vehicle_registration, status` |
| My trips | `GET /trips/` | `id, route_name, departure_time, arrival_time, available_seats, status, vehicle_registration` |
| Trip details | `GET /trips/{id}/` + `GET /routes/routes/{id}/` | `route_name, status, departure_time, arrival_time, vehicle_registration, driver_username, available_seats, route_id`; stops from the route; status button calls `change-status` (§3.2) |
| Live trip | `GET /trips/` + `POST /trips/{id}/change-status/` | `status` (see §3.2); ❌ no GPS/location, no passenger manifest |
| Schedule | `GET /trips/` | `departure_time, route_name, available_seats, status` |
| Profile & settings | `GET /auth/me/` + `GET /vehicles/vehicle-assignments/` | `first_name, last_name, username, phone_number, role`; assignment `vehicle_registration, status`; ❌ no availability toggle, no password change |
| QR validate / boarding | ❌ no endpoint | contract's `/driver/trips/{id}/tickets/validate/` does not exist |

### Admin

| Screen | Call | Fields used |
|---|---|---|
| Dashboard | `GET /vehicles/vehicles/`, `GET /trips/`, `GET /bookings/`, `GET /auth/drivers/` | counts + first bookings; ❌ no dashboard endpoint, no student count |
| Manage shuttles | `GET /vehicles/vehicles/`, `PATCH /vehicles/vehicles/{id}/`, `POST /vehicles/vehicles/` | `id, registration_number, vehicle_type, brand, model, color, capacity, status` |
| Bookings | `GET /bookings/` | `booking_reference, route_name, vehicle_registration, driver_username, status, booked_at` |
| Analytics | `GET /trips/` + `GET /bookings/` | client-side aggregates only; ❌ no reports endpoint |
| Manage users | `GET /auth/drivers/`, `POST /auth/drivers/` | drivers only: `id, username, email, first_name, last_name, phone_number, role`; ❌ no students list |
| Schedules (new screen) | `GET/POST /trips/`, `PATCH /trips/{id}/`, `DELETE`, `change-status`; `GET/POST /routes/routes/` | trip `route_id, vehicle_id, driver_id, departure_time, arrival_time, status`; route `name, code, description, status` |
| Settings | `GET /auth/me/` | `email, username, role, university_name` |
| Live tracking | ❌ no endpoint | contract's location endpoint was never approved/implemented |
| More / Support | static | — |

---

## 3. Mismatches and blockers

### 3.1 Booking creation payload is undocumented
`Booking` marks **every** field `readOnly` (`trip_id`, `student`, `status`, …).
A read-only serializer cannot be the create contract. The real create serializer is
not in the schema, so the writable field (`trip_id` vs `trip`) is **unknown**.
→ Booking UI stays blocked until the backend publishes `BookingCreate`
(or confirms `{"trip_id": <id>}`).

### 3.2 Trip status changes
`POST /trips/{id}/change-status/` documents the full `Trip` body, which contains no
writable `status`. The accepted body is **unknown**. `PATCH /trips/{id}/` also marks
`status` read-only.
→ Start/complete-trip buttons are wired to `change-status` with `{status}` but are
flagged as unverified until tested against a real admin/driver account.

### 3.3 No money anywhere
No `fare`, `price`, `amount`, `currency` on `Route`, `Trip`, `Booking` or `Vehicle`.
No payment endpoints. Payment screens cannot display or verify an amount.
→ Payment flow is blocked end-to-end; `Booking.status = CONFIRMED` is the only
proxy for "booked", and it is not a payment status.

### 3.4 Ticket / QR contract is undocumented
The ticket endpoints exist (re-read 2026-12-03): `GET /tickets/`,
`GET /tickets/{id}/`, `GET /tickets/{id}/qr_code/`, `POST /tickets/verify/`.
What is **not** documented:
- what `POST /tickets/verify/` accepts (`qr_token`? `ticket_number`? `code`?) and
  returns (a `valid` flag? the ticket? an error when invalid?),
- whether verification also marks the ticket `USED` or needs a second call,
- the `qr_code` response type (PNG/SVG image, or JSON data) and what it encodes.
→ The ticket screen renders the backend `qr_token` from `GET /tickets/` and never
invents one. The verify and QR-image wrappers are written but unused until the
contract is confirmed.

### 3.5 Registration leaves `university` null
`university` is optional on `StudentRegistration`. The current sign-up form did not
send it, so new students get `university: null` and every list endpoint returns
`[]` (observed live with a probe account). Added a university picker to sign-up.

### 3.6 Contract vs reality (paths)
| Contract | Reality |
|---|---|
| `GET /student/trips/` | `GET /trips/` |
| `GET/POST /student/bookings/` | `GET/POST /bookings/` |
| `GET /student/routes/` | `GET /routes/routes/` |
| `POST /driver/trips/{id}/start/`, `/complete/` | `POST /trips/{id}/change-status/` |
| `POST /driver/trips/{id}/tickets/validate/` | ❌ missing |
| `GET /transport-admin/dashboard/`, `/bookings/`, `/vehicles/`, `/students/` | flat `/bookings/`, `/vehicles/vehicles/`, `/auth/drivers/`; ❌ no students/dashboard |
| `/auth/verify-email/`, `/auth/resend-otp/`, `/auth/password-reset/` | ❌ missing |
| incidents | out of scope (and missing) |

### 3.7 Field/label mismatches in current code
| Code assumed | Schema says |
|---|---|
| `login({ username })` from "matric number / driver ID / admin email" | only `username`; admin login by email works only if `username == email` |
| register omitted `university` | optional, but null hides all data |
| Booking status labels `Upcoming / Completed / Cancelled` | enum `CONFIRMED / CANCELLED / COMPLETED / NO_SHOW` |
| `pax` (passenger count) on trips/bookings | ❌ no such field; use `available_seats` |
| `shuttle.name` | `registration_number` (+ `brand`, `model`) |
| fare `N600.00` in samples | ❌ no fare field |
| `driverId` "DRV-1024" | `User.id` (integer) |
| `university_name` fallback "University of Flux" | real `university_name` or null |

### 3.8 Error shapes (verified)
- `403` → `{ "detail": "You do not have permission to perform this action." }`
- validation → DRF field arrays (client normalises both, plus `{error:{…}}`).
- pagination: endpoints return plain arrays (no `count/results`), so the client
  treats responses as arrays. Re-check if the backend enables pagination.

---

## 4. What is wired in this branch

- QueryClientProvider + typed API modules (`src/api/student.js`, `driver.js`, `admin.js`)
  and TanStack Query hooks (`src/hooks/*`).
- Auth: login, session restore, refresh-once, logout, role from `/auth/me/`,
  university picker on sign-up.
- Student: home (next trip), routes & schedule, ticket (real booking, QR of
  `booking_reference`, clearly marked unverifiable).
- Driver: my trips, schedule, live trip status changes, profile.
- Admin: dashboard, shuttles (list/create/activate), bookings, analytics,
  users (drivers), schedules (new screen: trips + routes), settings.
- Loading / empty / error / 403 states on every connected screen.
- `VITE_USE_SAMPLE_DATA=true` still renders the original sample content on every
  screen when the API is down.

## 5. Still blocked (needs backend work or screenshots)

1. `BookingCreate` payload + fare → booking and payment flow.
2. `POST /tickets/verify/` request body and response are not published; QR
   boarding is wired to the documented paths but the verify call is unverified.
3. Trip `change-status` body confirmation.
4. Email verification / password reset endpoints.
5. Students list, dashboard/reports, live location, notifications, profile update.
6. Hi-fi Figma frames for the seven wireframe screens (Confirm ride, Route
   details, Track shuttle, My bookings, Student profile, Driver home, Trip
   details) to confirm colours and spacing. Structure is approved and built.

## 6. Verification status

| What | How | Result |
|---|---|---|
| OpenAPI schema | `/api/docs/` read from the live Swagger pages (30 paths) on 2026-12-03 | all paths/fields/enums in §1–2 come from it; ticket paths are new |
| Live read paths | probe account + live tunnel: register, login, `me`, list endpoints, `403` on `/auth/drivers/` | as documented |
| Live tunnel | old `electronics-cuts…` stopped resolving 2026-11-29; new `circuits-brooks…` does not resolve from the build machine either | live re-tests still blocked; screenshots used for the contract |
| Every screen (sample mode) | 22 routes opened in the browser with `VITE_USE_SAMPLE_DATA=true` | 0 console errors |
| The seven former placeholders | `/student/book`, `/student/routes/:id`, `/student/track`, `/student/bookings`, `/student/profile`, `/driver`, `/driver/trips/:id` opened in the browser | all render, 0 console errors, no horizontal overflow |
| Every screen (real-API mode) | not re-verified: the tunnel no longer resolves from the build machine | screens fall into the "Can't reach the server" state, as designed |
| Write paths | not tested against a real backend | request shapes still unverified (§3.1–3.2) |
| Booking create | not tested against a real backend | payload still unverified (§3.1) |
| `change-status` | not tested against a real backend | body still unverified (§3.2) |

## 7. Demo mode (today's presentation)

`VITE_USE_SAMPLE_DATA=true` fills **every** screen with figures and needs no
backend. `VITE_SKIP_LOGIN=true` lets you open the student, driver and admin areas
without an account (allowed in `npm run dev`, and in a build only while sample data
is on).

- `.env` → demo: sample **on**, login skip **on**.
- `.env.production` → same, so `npm run build && npm run preview` also demos.
- To go live: set `VITE_USE_SAMPLE_DATA=false` and `VITE_SKIP_LOGIN=false`
  (and point `VITE_API_BASE_URL` at the permanent backend).

In sample mode, buttons that would write (add shuttle, schedule trip, trip status,
add driver) either simulate locally or say "Demo mode: this change is not saved".
No request is sent while the tunnel is down.
