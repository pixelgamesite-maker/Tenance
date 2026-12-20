# Tenance

**Know what's happening with your property, wherever you are.**

Tenance is a rental and property management platform for Nigeria. It gives landlords, caretakers and tenants a shared, accountable record of each tenancy.

> **Status:** Planning. This repository has no application code yet. Everything below describes what we intend to build.

## The problem

- Landlords who live away from their property rely on calls, chats and bank alerts to know what is going on.
- Tenants face unclear charges and scattered payment and repair records.
- Disputes are hard to settle when there is no shared history.

## Who it is for first

Landlords living abroad or in another state, with a few units and a caretaker they cannot easily check on.

## First release (MVP)

- [ ] Landlord, caretaker and tenant accounts
- [ ] Properties, units and leases, including tenants who already live there
- [ ] Rent records, with each unit shown as paid, due soon, overdue or vacant
- [ ] Automated rent reminders
- [ ] Inspection photos and videos
- [ ] Repair requests and expense approvals
- [ ] Activity log of changes
- [ ] Monthly landlord report

### Later

Verified marketplace, short-let bookings, online rent payment, digital agreements and property history records.

## Roles and permissions

| Role | Can | Cannot |
|---|---|---|
| Landlord | Manage own properties, confirm payments, approve expenses | See other landlords' data |
| Caretaker | Update assigned units, report repairs, upload inspections and expenses | Confirm rent, approve expenses, change ownership or delete records |
| Tenant | View own lease, rent history and receipts, request repairs | See other tenants' records |

## Rent reminders

| When | Action |
|---|---|
| 3, 2 and 1 months before due date | Reminder with amount and date, asking about renewal |
| 2 weeks, 1 week and on the day | Reminder until payment is confirmed |
| After due date | Alert landlord and follow up with tenant |

Reminders are not legal notices to quit or of a rent increase.

## Tech stack (planned)

| Layer | Choice |
|---|---|
| Language | TypeScript |
| Web app | Next.js (installable, mobile-first) |
| Styling | Tailwind CSS |
| Database | PostgreSQL via Supabase |
| Authentication | Supabase Auth |
| File storage | Supabase Storage |
| Hosting | Vercel |
| Scheduled jobs | Vercel Cron |
| SMS / WhatsApp | Termii or WhatsApp Business Platform |
| Email | Resend |
| Payments (later) | Paystack or Flutterwave |

## Data model

- `users`: accounts
- `properties`: buildings and their members (landlord, caretaker)
- `units`: rentable spaces within a property
- `leases`: links a tenant to a unit for a period
- `payments`: rent records and confirmation status
- `inspections`: reports and media
- `repair_requests`: issues, costs and approvals
- `notifications`: reminders scheduled and sent
- `activity_logs`: who changed what, and when

## Principles

- **Permissions in the database:** use Supabase Row Level Security, not only checks in the interface.
- **No screenshot confirmations:** rent is paid only when the landlord or a verified payment confirms it.
- **History is kept:** corrections are logged instead of silently overwriting records.
- **Privacy:** collect only what is needed and review obligations under the Nigeria Data Protection Act.

## Getting started

Requires Node 20+.

```bash
npm install
npm run dev        # http://localhost:3000  (redirects to /dashboard)
```

All data comes from Supabase. With no keys set the app still builds and runs,
showing empty states (no sample data). `npm run build` produces a production
build.

### Project layout

```
src/
  app/
    (marketing)/         public marketplace (landing, /rent, /listing/[id])
    (app)/               landlord workspace (shared sidebar layout)
      dashboard/         portfolio overview
      properties/        list + [id] property to units
    login, signup        auth (Google or email/password)
    auth/callback        OAuth / email-confirm callback
    globals.css          design tokens (navy / orange)
  components/            UI, marketplace, auth form
  lib/
    types.ts             domain types (mirror the SQL schema)
    data.ts              landlord data loaders (Supabase)
    listings-data.ts     marketplace data loaders (Supabase)
    supabase/            browser + server clients, queries
supabase/migrations/     0001_init.sql, 0002_listings.sql
```

### Public marketplace

The public side needs no login:

- `/` landing with the navy/orange hero and search
- `/rent` browse with filters (city, type, price, inspected-only)
- `/listing/[id]` listing detail with the full move-in cost shown upfront

Listings come from the `listings` table (published rows only). The landlord
workspace (`/dashboard`, `/properties`) stays behind auth.

### Connecting Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/migrations/0001_init.sql`, then
   `supabase/migrations/0002_listings.sql`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Project
   Settings, API, the **anon** key) in `.env.local` locally, or in Railway
   Variables for the deploy.
4. **For Google sign-in:** in Supabase, Authentication, Providers, enable
   Google and add your Google OAuth client ID/secret. Add your site URL and
   `https://<your-domain>/auth/callback` to the allowed redirect URLs.
5. Open `/signup`, continue with Google or set an email and password.

Add listings by inserting rows into the `listings` table (set `published` to
true). A publish-from-the-dashboard flow is the next step.

### Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Supabase
(Postgres, Auth).
