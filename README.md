# RedPulse

RedPulse is a role-based emergency blood-request platform that connects patients, hospitals, and blood banks with nearby compatible blood donors. Users register under a role, create time-limited blood requests, and donors discover and respond to compatible requests near them.

## Problem statement

During a medical emergency, finding compatible donors fast is the bottleneck. RedPulse centralizes request creation, blood-group compatibility matching, and location-based donor discovery so that a requester can go from "we need 2 units of O− at this hospital" to a list of nearby eligible donors in one place.

## Key features

Verified against the codebase:

- Email/password authentication with short-lived JWT access tokens and rotating, hashed refresh-token sessions delivered via an httpOnly cookie (reuse detection revokes all sessions).
- Role-based accounts: donor, patient, hospital, blood bank, admin (admins are provisioned, not self-registered).
- Profile completion flow (per-role required fields, backend-computed).
- Donor availability toggle and geolocation update.
- Blood request lifecycle: creation with urgency-based expiry (12/24/48 h), status state machine (searching → partially fulfilled → fulfilled / expired / cancelled), cancellation, and a background expiration sweep every 60 s.
- Donor discovery feed filtered by ABO/Rh compatibility, activity, and expiry; atomic duplicate-response prevention with server-side compatibility and eligibility checks.
- Nearby-donor geospatial search (`$geoNear`, 2dsphere index) with radius escalation for critical/urgent requests.
- Blood-bank inventory management (per blood-group units, single and bulk updates).
- Admin area: platform stats, user list/search/verification, account deactivation/reactivation, request monitoring, and an immutable audit log for admin actions.
- Client-side role gating for admin/blood-bank/hospital pages (the API remains authoritative).

Not yet implemented (present as placeholders): real-time notifications (the notifications page shows static demo data), account settings, and donation-camp management. Donation history exists only as types, with no model or endpoints.

## Tech stack

- **Client:** React 19, TypeScript, Vite, React Router 7, Zustand, React Hook Form + Zod resolvers, Axios, `@vis.gl/react-google-maps` (Google Maps). Styling is plain CSS/inline styles — no UI framework.
- **Server:** Node.js, Express 5, TypeScript, Mongoose 9 / MongoDB Atlas, JWT (`jsonwebtoken`), bcrypt, Zod validation, cookie-parser, CORS.
- **Dev tooling:** tsx (server), ESLint (client). No test framework is configured.

## Repository layout

```text
client/                  React + Vite frontend
  src/features/...       feature folders (auth, blood-request, dashboard, profile, home)
  src/hooks/             shared hooks (useGeolocation)
server/                  Express + TypeScript API
  src/modules/           feature modules (auth, user, blood-request, donor, inventory, admin)
  src/middleware/        authenticate / authorize middleware
  src/shared/            blood-compatibility rules
  perf/explain.ts        read-only MongoDB query-plan inspection script
```

Each server module follows `*.routes.ts` → `*.controller.ts` → `*.service.ts` (+ `*.model.ts`, `*.validation.ts`, `*.types.ts`).

## Prerequisites

- Node.js and npm
- A MongoDB database (Atlas or local) reachable from the server
- Optional: a Google Maps JavaScript API key for map rendering (the UI falls back to a placeholder without it)

## Installation

```bash
# from the repository root
cd server && npm install
cd ../client && npm install
```

## Environment variables

Copy the provided `.env.example` files to `.env` in each folder and fill in real values. Do not commit `.env` files (both `.gitignore` files already exclude them).

**server/.env**

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | no (default 5000) | HTTP port |
| `NODE_ENV` | yes for production | Set to `production` so refresh cookies are `Secure`/`Strict` |
| `CORS_ORIGIN` | yes for production | Comma-separated list of allowed browser origins |
| `MONGODB_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | Signing secret for access tokens |
| `JWT_EXPIRES_IN` | no (default `15m`) | Access-token lifetime |
| `JWT_REFRESH_SECRET` | yes | Loaded/validated at startup; refresh tokens themselves are opaque random values stored as SHA-256 hashes |
| `JWT_REFRESH_EXPIRES_IN` | no (default `7d`) | Refresh-session lifetime |

**client/.env**

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | yes | Base URL of the API (e.g. `http://localhost:5000`) |
| `VITE_GOOGLE_MAPS_API_KEY` | no | Enables Google Maps rendering; restrict the key to your domain |

Note: the client `.env.example` also lists `VITE_FIREBASE_*` variables. No Firebase code path is active in the app right now; treat those entries as unused pending a decision to either remove the Firebase dependencies or implement the feature (see "Known limitations" below).

## Local development

Run the API first, then the client (it expects the API on `VITE_API_URL`):

```bash
# terminal 1 — server (compiles with tsx watch)
cd server && npm run dev

# terminal 2 — client (Vite dev server, default http://localhost:5173)
cd client && npm run dev
```

## Available scripts

**server**

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `tsx watch src/server.ts` | Development server with hot reload |
| `npm run build` | `tsc` | Compile to `dist/` (also the type check) |
| `npm start` | `node dist/server.js` | Run the compiled production build |

**client**

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `vite` | Development server |
| `npm run build` | `tsc -b && vite build` | Type check + production bundle |
| `npm run lint` | `eslint .` | Lint |
| `npm run preview` | `vite preview` | Serve the built bundle locally |

## API endpoints

All routes are prefixed with `/api` and return `{ success, message, errors?, data? }` JSON.

**Auth** — `POST /api/auth/register` (roles: donor/patient/hospital/bloodBank), `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`

**Users** — `GET /api/users/me`, `PATCH /api/users/me`, `PATCH /api/users/me/availability` (donors), `PATCH /api/users/me/location`

**Blood requests** — `POST /api/blood-requests` (non-donor roles), `GET /api/blood-requests` (requester roles are server-scoped to their own requests), `GET /api/blood-requests/discover` (donors), `GET /api/blood-requests/:id`, `PATCH /api/blood-requests/:id/status`, `POST /api/blood-requests/:id/cancel`, `POST /api/blood-requests/:id/respond` (donors), `GET /api/blood-requests/:id/responses` (owner/admin)

**Donors** — `GET /api/donors/nearby`

**Inventory** — `GET /api/inventory`, `PUT /api/inventory`, `PUT /api/inventory/:bloodGroup` (blood bank/admin)

**Admin** — `GET /api/admin/stats`, `GET /api/admin/users`, `GET /api/admin/users/:id`, `PATCH /api/admin/users/:id/verify|reject|deactivate|reactivate`, `GET /api/admin/blood-requests`, `GET /api/admin/pending-verification`, `GET /api/admin/audit-logs`

**Health** — `GET /api/health`

## Database setup

Provide `MONGODB_URI` pointing at an empty or existing database. Mongoose creates the collections and indexes (`User`, `RefreshToken`, `BloodRequest`, `Inventory`, `AuditLog`) on first use, including the 2dsphere indexes used by geospatial queries and TTL deletion of expired refresh sessions. No migration step is required.

## Testing

No automated tests are configured in either app. Verification currently relies on `npm run build` (both apps compile with strict TypeScript) and `npm run lint` on the client.

## Deployment

No deployment configuration (CI/CD, Docker, or hosting manifests) exists in this repository, so no deployment steps are claimed here. To run the production build manually: `npm run build && npm start` in `server/` with production environment variables set, and serve `client/dist/` as static files with `VITE_API_URL` and server `CORS_ORIGIN` pointed at the deployed origins.

## Known limitations / open items

- No automated tests.
- No rate limiting or security-header middleware (e.g. helmet) — dependencies that are not already present were intentionally not added during the audit.
- Notifications, settings, and donation-camp pages are placeholders.
- Firebase client/server packages are installed but unused; removal (or a real feature using them) is pending a decision.
- `perf/explain.ts` is a manual diagnostics script, not part of the build.

## License

No license file is present in the repository. All rights reserved by the owner — add a `LICENSE` before public release if you intend to define reuse terms.
