# SalonBook — Client (Next.js)

A premium salon booking experience built with **Next.js 16**, **Better Auth**
and **Tailwind CSS**. Customers browse services, book appointments, manage
their profile and pay through Stripe. Admins manage services, appointments,
customers and transactions from a role-protected dashboard.

- **Client repo:** https://github.com/HR-Rana/salune-booking-app
- **API repo:** https://github.com/HR-Rana/saloone-app-backend
- **Live app:** https://saloone-app-frontend.vercel.app
- **Live API:** https://saloone-app-backend.vercel.app

## Features

- Public home page, service catalogue with search/category/sort, and contact.
- Protected service details, booking flow, dashboards and payment pages.
- **Better Auth** email/password + Google sign-in. Sessions are exchanged for
  short-lived JWTs (`/api/auth/token`) that the Express API verifies via JWKS.
- Customer dashboard: stats, appointments, cancel pending bookings, pay
  confirmed bookings with Stripe, payment history, profile + photo upload.
- Admin dashboard: revenue/appointment stats, service CRUD with Cloudinary
  uploads, appointment confirmation, customer blocking, transaction history.
- Role-based redirects and blocked-account handling; the API re-checks role and
  blocked state on every request.
- Toast notifications (Sonner) instead of browser `alert()`.
- Responsive dark/gold salon UI, skeleton loaders and friendly error states.
- Private routes survive a full page refresh (cookie gate in `proxy.ts` plus
  client-side session verification).

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19 + Tailwind CSS 4 |
| Auth | Better Auth 1.7 (`mongodb` adapter, JWT plugin) |
| API calls | Typed `fetch` wrapper in `lib/api.ts` |
| Toasts | Sonner |
| Payments | Stripe Checkout (redirect) |
| Images | Cloudinary remote patterns + file uploads |

## Project structure

```
saloone-app-frontend/
├─ app/                 # routes (public, auth, dashboard, admin, payment)
├─ components/          # UI, dashboard and auth components
├─ lib/
│  ├─ auth.ts           # Better Auth server config
│  ├─ auth-client.ts    # Better Auth client + JWT helper
│  ├─ api.ts            # typed API client with Bearer token
│  ├─ types.ts          # shared API types
│  └─ format.ts         # currency/date/badge helpers
└─ proxy.ts             # optimistic private-route cookie gate
```

## Local setup

```bash
git clone https://github.com/HR-Rana/salune-booking-app.git
cd salune-booking-app/saloone-app-frontend
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

The Express API must be running at `NEXT_PUBLIC_API_URL` (default
`http://localhost:5000`).

## Demo accounts

The shared Atlas database (`DB_NAME=saloone`) is seeded with 14 services,
3 customers, 5 appointments (confirmed, pending and cancelled) and one paid
transaction recorded from a signature-verified webhook event.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@salonbook.test` | `SalonBook123` |
| Customer | `demo.customer@salonbook.test` | `SalonBook123` |

These credentials are for assignment evaluation only — change them before any
real-world use. Admin accounts are promoted out-of-band with the API's
`npm run make-admin` script; public sign-up never creates an admin.

## Environment variables

`saloone-app-frontend/.env.local` is git-ignored. Use `.env.example` as the
template. Vercel injects `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL` and
`NODE_ENV` automatically; do not set them manually.

| Name | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | yes | Public app URL, e.g. `http://localhost:3000` |
| `NEXT_PUBLIC_API_URL` | yes | Express API base URL, e.g. `http://localhost:5000` |
| `NEXT_PUBLIC_CURRENCY` | no | Display currency, default `usd` |
| `BETTER_AUTH_URL` | yes | Better Auth base URL (same origin) |
| `BETTER_AUTH_SECRET` | yes | Long random secret for Better Auth |
| `TRUSTED_ORIGINS` | no | Extra comma-separated trusted origins |
| `MONGODB_URI` | yes | MongoDB Atlas URI (same database as API) |
| `DB_NAME` | yes | Shared database name (e.g. `saloone`) |
| `GOOGLE_CLIENT_ID` | no | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | no | Google OAuth client secret |

### Google OAuth

In Google Cloud Console add an authorized redirect URI:

```
http://localhost:3000/api/auth/callback/google
https://<your-domain>/api/auth/callback/google
```

Google sign-in creates a normal **customer** account. Admin roles are assigned
out-of-band with the API's `npm run make-admin -- email@example.com` script.

## Authentication and authorisation

1. Better Auth stores sessions in MongoDB and issues a JWT on demand.
2. `lib/api.ts` fetches `/api/auth/token` and sends
   `Authorization: Bearer <token>` to Express.
3. Express verifies the JWT against `/api/auth/jwks`, then reloads the user from
   MongoDB to enforce current role and blocked state.
4. `proxy.ts` performs an optimistic cookie check so signed-out visitors are
   redirected before a private page renders. Real authorisation always happens
   in the API.

## Scripts

```bash
npm run dev      # development server (Turbopack)
npm run build    # production build
npm run start    # serve the production build
npm run lint     # ESLint
```

## Deployment notes

- Deploy on Vercel (or any Node host) with the environment variables above.
- The Next.js app lives in `saloone-app-frontend/`, so set that as the Vercel
  **Root Directory** (otherwise the deployment returns 404s).
- Production values for the Vercel project:

  | Variable | Value |
  | --- | --- |
  | `NEXT_PUBLIC_APP_URL` | `https://saloone-app-frontend.vercel.app` |
  | `NEXT_PUBLIC_API_URL` | `https://saloone-app-backend.vercel.app` (no `/api` suffix) |
  | `NEXT_PUBLIC_CURRENCY` | `usd` |
  | `BETTER_AUTH_URL` | `https://saloone-app-frontend.vercel.app` |
  | `BETTER_AUTH_SECRET` | same strong secret as production (generate with `openssl rand -base64 32`) |
  | `MONGODB_URI` / `DB_NAME` | the same Atlas database as the API (`DB_NAME=saloone`) |
  | `TRUSTED_ORIGINS` | optional extra origins, comma-separated |
  | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | enable Google sign-in (optional) |

- `NEXT_PUBLIC_*` values are inlined at **build time**: change them in Vercel
  and then **redeploy** (a plain env-var save is not enough).
- If `BETTER_AUTH_URL` is left at `localhost` on Vercel, the app automatically
  falls back to the deployment's production URL (`VERCEL_PROJECT_PRODUCTION_URL`)
  and trusts it as an origin.
- If the production build still has a `localhost` API URL baked in (for example
  `NEXT_PUBLIC_API_URL` was copied from `.env.local`), the client automatically
  calls `https://saloone-app-backend.vercel.app` when served over HTTPS. Set
  `NEXT_PUBLIC_API_URL` in Vercel anyway and redeploy so the bundle is correct.
- The API verifies the JWT issuer/audience against `BETTER_AUTH_URL`, so both
  services must use exactly the same URL (no trailing slash).
- Set the API's `CLIENT_URL` to the deployed client origin to avoid CORS errors.
- Add the deployed `/api/auth/callback/google` URI to Google OAuth.
- Add `res.cloudinary.com` (already configured) to `next.config.ts` image
  remote patterns.
- Stripe success/cancel URLs are built by the API from its `CLIENT_URL`; keep
  that value in sync with this deployment.
