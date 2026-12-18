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

The app runs with **no external services**: the landlord dashboard renders the
demo dataset in `src/lib/seed.ts`, clearly labelled as demo data. `npm run build`
produces a production build.

### Project layout

```
src/
  app/
    (app)/               landlord workspace (shared sidebar layout)
      dashboard/         portfolio overview
      properties/        list + [id] property → units
    globals.css          design tokens (navy / orange)
    layout.tsx           root layout, fonts, metadata
  components/ui.tsx      status badges, cards, demo banner
  lib/
    types.ts             domain types (mirror the SQL schema)
    seed.ts              demo data
    data.ts              accessors (swap bodies for Supabase later)
    format.ts            naira / date helpers
supabase/migrations/     0001_init.sql — schema + row-level security
```

### Wiring up Supabase (next phase)

`supabase/migrations/0001_init.sql` defines the Postgres schema and row-level
security. To connect it: create a Supabase project, run the migration, add
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`,
and replace the bodies in `src/lib/data.ts` with Supabase queries. The screen
code and types stay the same.

### Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 ·
Supabase (Postgres) for the next phase.
