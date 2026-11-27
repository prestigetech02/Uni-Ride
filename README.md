# CFluxRide — Uni-Ride Frontend

Campus transportation, simplified. The frontend for the Uni-Ride e-ticketing
project (Team Flux), built with **React 19 + Vite + Tailwind CSS 4** and wired
to the Django REST backend with JWT authentication.

## Quick start

```bash
npm install
cp .env.example .env      # then edit VITE_API_BASE_URL
npm run dev               # http://localhost:5173
```

> **`.env` is git-ignored.** Every developer/deployment sets their own
> `VITE_API_BASE_URL`.

## Environment configuration (IMPORTANT)

The API base URL is **never hardcoded**. It is read from env vars:

| File | Used when | Value |
| --- | --- | --- |
| `.env` | local `npm run dev` | current Cloudflare Quick Tunnel URL |
| `.env.production` | `npm run build` / deploy | the backend's real apex-domain URL |

**The team decision: no more local/tunnel URLs in production.** When the
backend is hosted on the apex domain, update `.env.production`:

```
VITE_API_BASE_URL=https://api.yourdomain.com/api/v1
```

…rebuild, and every request (including the JWT flows) targets production.
No component code ever changes.

## Authentication (already wired)

`src/api/client.js` attaches `Authorization: Bearer <access_token>` to every
request, and silently refreshes the token once on a `401` before retrying.
`src/auth/AuthContext.jsx` restores the session on page load via
`GET /auth/me/`, and `src/auth/ProtectedRoute.jsx` guards routes by role
(`STUDENT` / `DRIVER`).

Endpoints used:

- `POST /api/v1/auth/register/` — sign-up (then auto-login)
- `POST /api/v1/auth/login/` — accepts email **or** username
- `POST /api/v1/auth/token/refresh/` — automatic on expiry
- `GET  /api/v1/auth/me/` — session restore / source of truth for the role
- `POST /api/v1/auth/logout/` — blacklists refresh token

Test account: `student001` / `StudentPass123!` (role STUDENT).
Swagger docs: `<backend-base-url>/api/docs/`

> **Note on register payload:** field names follow Django snake_case
> (`username`, `email`, `first_name`, `phone_number`, `role`, `matric_number`…).
> If the backend serializer expects different keys, adjust the `payload`
> object in `src/Pages/SignUpPage.jsx` — the API error message will name the
> exact field.

## Project structure

```
src/
  api/            # client.js (fetch + JWT + auto-refresh), auth.js (endpoints)
  auth/           # AuthContext.jsx, ProtectedRoute.jsx (role-based guards)
  Pages/          # Figma-aligned screens
    LandingPage, LoginPage, SignUpPage,
    StudentDashboard, BookShuttle, MyBookings, StudentProfile, Payments,
    DriverDashboard
  App.jsx         # routing + auth providers + protected routes
  index.css       # Tailwind 4 entry + CFlux brand tokens
```

## Deploying the frontend (get your production URL)

### Vercel (recommended — free)
1. Push this repo to GitHub.
2. Import the repo at [vercel.com/new](https://vercel.com/new).
3. Framework preset: **Vite**. Build command `npm run build`, output `dist`
   (`vercel.json` already handles SPA routing).
4. Add the environment variable `VITE_API_BASE_URL` =
   your backend production URL (Project → Settings → Environment Variables).
5. Deploy — you get `https://uni-ride.vercel.app` (or wire it to your apex
   domain: Settings → Domains).

### Netlify (alternative)
Import the repo at app.netlify.com — `netlify.toml` already sets the build
command and SPA redirects. Add `VITE_API_BASE_URL` in
Site settings → Environment variables.

**Reminder for the backend team:** the Django backend must allow this
frontend origin in `CORS_ALLOWED_ORIGINS` (e.g. `https://uni-ride.vercel.app`)
or the browser will block API calls.

## Scripts

| Command | Action |
| --- | --- |
| `npm run dev` | local dev server with HMR |
| `npm run build` | production build to `dist/` (uses `.env.production`) |
| `npm run preview` | preview the production build locally |
| `npm run lint` | oxlint |
