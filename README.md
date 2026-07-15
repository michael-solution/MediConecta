# MediConecta — Telemedicine & Medical Appointment Management (MVP)

A modern, dark-blue-themed telemedicine platform for the Honduran market: patients search doctors by specialty, book and pay for consultations, and meet over video; doctors manage their schedule and patients; admins approve doctors and run the marketplace. Fully bilingual (Spanish/English) via `next-intl` — no hardcoded UI strings.

## Stack

- **Next.js 16.2.9** (App Router, TypeScript, Turbopack)
- **Prisma 6** ORM → **Supabase Postgres**
- **Supabase Auth** (`@supabase/ssr`) for authentication, **Supabase Storage** for private consultation documents
- **TanStack React Query** for all client data fetching/mutations
- **next-intl** for i18n (`es` default, `en`), locale-prefixed routing
- **Tailwind CSS v4** with a custom navy/blue brand theme
- **Stripe** Checkout for payments (optional — see Demo mode below)
- **Daily.co** for video consultations (optional — see Demo mode below)
- **react-hook-form + zod** for forms/validation

## Getting started

```bash
npm install
npm run db:push      # or `npm run db:migrate` if you want tracked migrations
npm run db:seed       # creates specialties, storage bucket, and demo accounts
npm run dev
```

App runs at http://localhost:3000 and redirects to `/es` (or `/en`, based on browser locale).

Requires **Node.js ≥ 22** (Supabase's JS SDK requires it). If you're on an older Node, install v22+ via `nvm`.

### Environment variables

Copy `.env.example` for reference — the real `.env` in this repo is already filled in with this project's Supabase credentials. Two groups:

**Required** (already set): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL`, `DIRECT_URL`, `SERVICE_ROLE_KEY`, `NEXT_PUBLIC_APP_URL`, `CRON_SECRET`.

**Optional — Stripe & Daily.co** (blank by default, see Demo mode):
`STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `DAILY_API_KEY`, `DAILY_DOMAIN`.

> `SERVICE_ROLE_KEY` must be the **service_role** JWT (or `sb_secret_...` key) from Supabase Dashboard → Project Settings → API Keys — not the JWT signing secret. It's used server-side only (creating auth users, syncing doctor-approval status, private document storage) and must never be exposed to the client.

### Demo accounts (from `npm run db:seed`)

| Role    | Email                      | Password    |
| ------- | --------------------------- | ----------- |
| Admin   | admin@mediconecta.test      | `Demo1234!` |
| Doctor  | doctor@mediconecta.test     | `Demo1234!` (pre-approved, Mon–Fri 9am–5pm availability) |
| Patient | patient@mediconecta.test    | `Demo1234!` |

You can also register new patients/doctors through the app; new doctors land in "pending approval" until the admin approves them from `/admin/doctors`.

## Booking & payment flow

Payment happens **after** the consultation, not at booking time — the doctor and patient confirm the appointment will go ahead before any money changes hands:

1. **Request** — patient picks a slot; the appointment is created as `PENDING_APPROVAL`. No payment yet.
2. **Approve / decline** — the doctor reviews the request. Approving creates the Daily.co video room and confirms the appointment (`CONFIRMED`); declining cancels it with an optional reason.
3. **Consultation** — both sides join the video call at the scheduled time.
4. **Complete** — the doctor marks the consultation complete, moving the appointment to `PENDING_PAYMENT`.
5. **Pay** — the patient pays (Stripe Checkout, or auto-confirmed in demo mode — see below). On success the appointment reaches its final `COMPLETED` state and commission is calculated.

## Demo mode (no Stripe/Daily keys required)

This MVP is fully usable end-to-end without live payment/video credentials:

- **Payments**: with `STRIPE_SECRET_KEY` unset, paying for a completed consultation auto-confirms it (marked "demo mode" in the UI) instead of redirecting to Stripe Checkout. Commission math still runs against the configured rate.
- **Video calls**: with `DAILY_API_KEY` unset, the call page shows a clear "not configured" message instead of erroring.

Drop in real keys any time — no code changes needed, both integrations activate automatically once the env vars are set.

### Wiring up Stripe

1. Set `STRIPE_SECRET_KEY` / `STRIPE_PUBLISHABLE_KEY` from your Stripe dashboard.
2. For local webhook testing: `stripe listen --forward-to localhost:3000/api/webhooks/stripe` and put the printed signing secret in `STRIPE_WEBHOOK_SECRET`.
3. In production, add a webhook endpoint pointing at `/api/webhooks/stripe` listening for `checkout.session.completed`.

### Wiring up Daily.co

1. Create a Daily.co account, set `DAILY_API_KEY` (and `DAILY_DOMAIN` if using a custom subdomain).
2. Your Daily.co account needs a payment method on file (Dashboard → Billing) before video calls can actually be joined — the API works without one, but joining a call is blocked until then.
3. Rooms are created automatically when the doctor approves an appointment request (see `src/lib/daily.ts`).

## Email notifications

- **Verification & password recovery** use Supabase Auth's built-in emails (configure templates/redirect URLs in Supabase Dashboard → Authentication → Email Templates / URL Configuration — allow-list `http://localhost:3000/**` and your production domain).
- **All other events** (booking confirmation, reminders, cancellation, reschedule, payment receipt, consultation completed, doctor approval, new-booking alert) go through `src/lib/notifications.ts`. Every event has a real ES/EN template and is logged to `NotificationLog` in the DB and to the server console — swap the `console.log` for a provider like Resend/SendGrid to go live; no call sites need to change.
- **Reminders** (24h / 1h before an appointment) are sent by `/api/cron/reminders`, guarded by `CRON_SECRET`. `vercel.json` schedules it every 15 minutes on Vercel; if self-hosting, trigger it with any scheduler (cron, Supabase `pg_cron`, GitHub Actions, etc.) hitting that URL with `Authorization: Bearer $CRON_SECRET`.

## Project structure

```
src/
  proxy.ts                 # locale negotiation + Supabase session refresh + role-based route guards
  i18n/                     # next-intl routing/navigation/request config
  lib/                      # prisma client, supabase clients, stripe, daily, notifications, scheduling, validations
  components/ui/            # design-system primitives (Button, Card, Input, Modal, Badge, Alert...)
  components/layout/        # Navbar, Footer, LocaleSwitcher, DashboardShell (portal sidebar)
  components/appointments/  # shared AppointmentDetail + VideoCall used by both patient & doctor portals
  app/[locale]/
    (landing, login, register, forgot/reset-password, verify-email)
    doctors, doctors/[id]                  # public doctor directory + booking
    patient/...                            # patient portal (role-guarded)
    doctor/...                             # doctor portal (role + approval-guarded)
    admin/...                              # admin portal (role-guarded)
  app/api/                  # route handlers consumed by React Query hooks in lib/queries/
messages/es.json, messages/en.json         # every UI string, keyed — no hardcoded text
prisma/schema.prisma, prisma/seed.ts
```

## Architecture notes

- **Auth**: Supabase Auth is the identity source of truth; a matching `User` row (and `DoctorProfile` for doctors) is created in Postgres via Prisma right after signup. Role and doctor-approval status are mirrored into Supabase's `user_metadata` so `proxy.ts` can guard routes without a DB round-trip on every request.
- **Scheduling**: doctors set a recurring weekly availability template (`DoctorAvailability`); available slots are computed on demand (`src/lib/scheduling.ts`) against booked appointments, fixed to the `America/Tegugalpa` (UTC-6, no DST) offset since this MVP targets Honduras only.
- **Commission**: a single global `CommissionSetting` percentage (admin-editable) is applied at payment-confirmation time to compute `commissionAmount` / `doctorEarning` on each `Payment` row.
- **Documents**: private Supabase Storage bucket `documents`; uploads/downloads always go through server routes that check the requester is the patient or doctor on that appointment (never exposed as a public bucket).

## Verification

```bash
npm run build             # type-checks + builds all routes
npx prisma migrate status # confirms the DB schema is in sync
npm run dev                # manual smoke test in the browser
```

Manual smoke test: register a patient, log in as the seeded admin and approve a doctor (or use the pre-approved seeded doctor), book an appointment as the patient, confirm the "demo mode" banner appears (no Stripe key set), open the appointment and confirm document upload (doctor) / download (patient) works, check `NotificationLog` rows via `npm run db:studio`.
