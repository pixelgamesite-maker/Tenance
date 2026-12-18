# Tenance — Product Architecture & Plan

*Planning document. No code yet. This is the map we build from.*

---

## 0. The one decision that matters

The brief describes six products in one: a marketplace, a management suite, a short-let engine, a verification service, a property passport, and an admin platform. All of it is worth building **eventually**. None of it should be built **first**.

**Recommendation:** build Tenance in one direction — *management first, marketplace second*. The wedge is the diaspora and remote landlord who cannot see what their caretaker is doing. That person has money, a real problem, and no good tool. Win them, and you have supply (properties) for the marketplace later, for free.

Everything below separates **MVP** (the wedge) from **Later** (the vision). If you read nothing else, read this section and the roadmap.

---

## 1. Product requirements (condensed)

**Problem we lead with:** remote landlords have no reliable, accountable record of what happens at their property — rent, repairs, expenses, occupancy — and depend on a caretaker's word.

**Who we serve first:** landlords abroad or out-of-state with 1–20 units and a caretaker, plus the caretakers and tenants attached to those units.

**The promise:** *Know what's happening with your property, and have a record to prove it.*

**What "done" looks like for the MVP:** a remote landlord logs in and sees every unit, who's in it, what rent is owed, what repairs are open, what the caretaker spent — and can confirm payments and approve costs, with every action logged.

**Explicitly out of scope for MVP:** public marketplace, short-lets, online rent payment, e-signatures, tenant screening, property passport as a feature, market insights, technician directory. All deferred, not dropped.

---

## 2. Application sitemap

```
Public
 ├─ Landing (what Tenance is, for landlords)
 ├─ Sign up / Sign in
 └─ Invite accept (caretaker or tenant invited by a landlord)

App (role decides what loads)
 ├─ Landlord
 │   ├─ Overview (portfolio, occupancy, rent due, open repairs, activity)
 │   ├─ Properties → Property → Units → Unit
 │   ├─ Leases (tenant ↔ unit, dates, rent)
 │   ├─ Rent (status board, confirm payment, reminders)
 │   ├─ Repairs (requests, approve quotes, track)
 │   ├─ Expenses (caretaker submissions, approve)
 │   ├─ Inspections (photo/video reports)
 │   ├─ Activity log
 │   ├─ Reports (monthly per property)
 │   └─ People (invite caretaker, manage tenants)
 │
 ├─ Caretaker (restricted)
 │   ├─ Assigned units
 │   ├─ Submit inspection / photos
 │   ├─ Report repair
 │   └─ Submit expense + receipt
 │
 ├─ Tenant
 │   ├─ My tenancy (unit, landlord, rent, dates, agreement)
 │   ├─ Payments (history, receipts, next due)
 │   └─ Maintenance (report, track)
 │
 └─ Admin (internal, thin at first)
     ├─ Users
     ├─ Verification queue
     └─ Reports / abuse
```

*Marketplace, Stays, and the full Admin suite attach to this tree in later phases.*

---

## 3. Dashboards and their screens (MVP)

**Landlord — Overview:** portfolio totals (properties, units, occupied/vacant, occupancy %), rent expected vs collected vs overdue, units expiring in 90 days, open repairs, recent activity. Two simple charts (rent collected by month, occupancy). Nothing else.

**Landlord — Property → Unit:** each unit shows status (paid / due soon / overdue / vacant / maintenance), current lease, rent, dates, payment history, repair history.

**Landlord — Rent:** a status board across all units; "confirm payment" is a landlord-only action; reminder schedule visible per unit.

**Landlord — Repairs & Expenses:** request → quote → **landlord approves** → in progress → done → confirmed. Expenses: description, amount, property/unit, submitted-by, receipt, approval status.

**Caretaker:** only assigned units; can submit inspections, report repairs, submit expenses with receipts. Cannot confirm rent, approve expenses, edit history, or see financials beyond their own submissions.

**Tenant:** their lease, rent history and receipts, next due date, and a form to report maintenance.

---

## 4. Role & permission matrix (MVP)

| Action | Tenant | Caretaker | Manager¹ | Landlord | Admin |
|---|---|---|---|---|---|
| View assigned units | — | ✓ | ✓ | ✓ (own) | ✓ |
| See landlord financials | — | — | ✓ (assigned) | ✓ (own) | ✓ |
| Submit inspection / media | — | ✓ | ✓ | ✓ | — |
| Report repair | ✓ (own unit) | ✓ | ✓ | ✓ | — |
| Submit expense | — | ✓ | ✓ | ✓ | — |
| **Approve expense / quote** | — | — | ✓ (if authorized) | ✓ | — |
| Record a payment | — | — | ✓ (if authorized) | ✓ | — |
| **Confirm a payment** | — | — | — | ✓ | — |
| Edit / delete history | — | — | — | — (logged corrections only) | — |
| Invite people | — | — | — | ✓ | — |
| Verify accounts / listings | — | — | — | — | ✓ |

¹ Property manager arrives in a later phase; shown here so the model accounts for it.

**Rule:** permissions live in the database (row-level security), not just the UI. A landlord sees only their properties; a caretaker only assigned units; a tenant only their own lease.

---

## 5. Feature breakdown — MVP vs Later

**MVP (Phase 1)**
Accounts & roles · properties · units · leases (incl. tenants who already live there) · rent tracking + status board · automated reminders (SMS/WhatsApp + in-app) · landlord-confirmed payments · inspections with photo/video · repairs workflow · expense approvals · immutable activity log · monthly landlord report · restricted caretaker account · basic tenant portal · thin admin.

**Later (in roughly this order)**
Public marketplace + listings + transparent fee disclosure + inspection scheduling + applications (Phase 2) · identity & authorized-manager verification (Phase 2) · online rent payment via Paystack/Flutterwave + receipts (Phase 3) · rental agreements / e-sign (Phase 3) · consent-based tenant screening (Phase 3) · Tenance Stays short-lets + calendars + bookings (Phase 4) · multi-client property managers (Phase 4) · full admin suite (Phase 4) · Property Passport as a public product + market insights + technician directory + native apps (Phase 5).

---

## 6. Technical architecture

| Layer | Choice | Why |
|---|---|---|
| Language | TypeScript end to end | One language, fewer seams |
| Web | Next.js (App Router), mobile-first, installable | Most users on phones |
| UI | Tailwind CSS + shadcn/ui | Coherent design system, fast |
| Backend/DB | Supabase (PostgreSQL) | Postgres + Auth + Storage + RLS in one |
| Authz | **Row-Level Security** in Postgres | Security at the data layer, not just UI |
| Storage | Supabase Storage (private buckets) | Inspection media, receipts, documents |
| Hosting | Vercel | Fits Next.js |
| Reminders | Vercel Cron → daily due-date job | Logs what it sent; no duplicates |
| Messaging | Termii or WhatsApp Business + Resend (email) | Reach tenants where they are |
| Payments (Phase 3) | Paystack or Flutterwave, kept modular | Don't custody funds early |

**Non-negotiables from the brief, honored here:** separate users from roles; many properties per landlord; many units per property; many tenancies over a unit's life; full tenancy history; DB-level access control; audit logs; no screenshot ever marks rent paid; prevent double-bookings (when Stays ships).

---

## 7. Database schema

**Core MVP tables** (Postgres; every table has `id`, `created_at`):

- **profiles** — extends Supabase auth user: name, phone, locale, home currency.
- **properties** — `owner_id` → profiles, name, address, city, state.
- **property_members** — `property_id`, `user_id`, `role` (landlord / manager / caretaker), `scope`. *This join table is how one person holds different roles on different properties.*
- **units** — `property_id`, label, bedrooms, rent_amount, status (vacant / occupied / maintenance / reserved).
- **leases** — `unit_id`, `tenant_id` → profiles, rent_amount, currency, start_date, due_date, status (active / ended). *History is kept: a unit has many leases over time.*
- **payments** — `lease_id`, amount, period, method, **confirmed_by** (landlord/manager) + confirmed_at, status. *Null confirmer = not paid.*
- **repair_requests** — `unit_id`, reported_by, description, media[], priority, estimated_cost, **approved_by**, status (submitted→reviewed→approved→assigned→in_progress→completed→confirmed).
- **expenses** — `property_id`, `unit_id?`, description, amount, submitted_by, receipt_url, **approved_by**, status.
- **inspections** — `unit_id`, inspector_id, notes, media[], date.
- **activity_logs** — actor, action, entity, entity_id, old_value, new_value, at. *Append-only; corrections are new rows, never overwrites.*
- **notifications** — user_id, type, channel, payload, scheduled_for, sent_at.

**Relationships:** profile 1—* property; property 1—* unit; unit 1—* lease; lease 1—* payment; unit 1—* repair/inspection; property 1—* expense; everything writes to activity_logs.

**RLS sketch:** a row is visible if the requester owns the property, or is a `property_member` of it, or (for tenants) is the `tenant_id` on the lease. Writes that change money or status check the member's role.

**Later tables:** listings, verification_requests, verification_records, applications, agreements, rent_schedules, short_let_listings, availability, reservations, guests, reviews, subscriptions, disputes, reports, admin_logs.

---

## 8. User journeys

**Landlord (abroad):** signs up → adds a property and its units → adds existing tenants and lease dates → invites the caretaker → sees the portfolio fill in → gets reminders before each rent is due → confirms payments → approves a repair quote with photos attached → reads the monthly report. *Value on day one, before any unit is vacant.*

**Caretaker:** accepts invite → sees only assigned units → uploads an inspection with photos → reports a leak with a photo and a quote → submits an expense with a receipt → waits for the landlord's approval. *Clear, limited, not bypassed.*

**Tenant:** gets a reminder 3 months out → sees rent, dates, and past receipts → reports a broken door with a photo → follows its status. *Not forgotten after move-in.*

**Property manager (Phase 4):** one login across several landlords' portfolios → scoped to assigned properties → records and reports per client.

**Short-let operator (Phase 4):** lists units → sets a calendar → confirmed booking blocks the dates everywhere → tracks check-ins and revenue.

---

## 9. Development roadmap

- **Phase 0 — now (no build):** concierge pilot. Run 5–10 remote landlords by hand (WhatsApp + the clickable prototype) for ~3 months. Target: **≥4 landlords who pay.** This is the go/no-go gate.
- **Phase 1 — MVP (~6–10 weeks once Phase 0 passes):** everything in §5 MVP. Ship to the pilot landlords.
- **Phase 2 — Marketplace:** listings from existing units when they go vacant; transparent total-cost disclosure; inspection scheduling; applications that flip a unit vacant→occupied. Identity + authorized-manager verification.
- **Phase 3 — Money:** online rent payment, receipts, agreements/e-sign, consent-based screening.
- **Phase 4 — Breadth:** Tenance Stays, multi-client managers, full admin.
- **Phase 5 — Moat:** Property Passport as a product, market insights, technician directory, native apps.

Don't start a phase until the one before it has real users doing the thing.

---

## 10. Risks, gaps, and recommendations

- **Scope is the biggest risk.** Building the whole brief at once is how this dies. Sequence it. *(This is the whole reason for §0.)*
- **Marketplace liquidity is chicken-and-egg.** Leading with it means empty listings and no tenants. Management-first sidesteps this: you accumulate real properties before you need buyers.
- **"Ownership verified" is a legal trap.** Reviewing a document is not confirming title. Start with *identity* and *authorized-manager* only; never imply a legal guarantee. Get a property lawyer's view before offering more.
- **Don't custody rent money early.** Holding funds invites regulatory duties (and recent CBN rules are tightening). Record payments or route through a licensed provider; let money land in the landlord's account.
- **Tenant data is regulated.** Leases, IDs, contact details fall under the Nigeria Data Protection Act. Collect the minimum, lock access with RLS, and write a plain privacy notice. Past tenants' records shouldn't trail a property indefinitely.
- **Operations, not just software.** Inspections and repairs need a human on the ground. Decide who does fieldwork and what each property costs you to serve, or the margin vanishes.
- **Caretaker buy-in.** If it feels like surveillance, caretakers won't use it. Give them a clean, simple role and credit for good work.
- **Gap — pricing isn't proven.** Model is sound; the number isn't. Settle it in the pilot (e.g. a per-unit yearly fee billed near rent time), not in a spreadsheet.
- **Gap — no dispute path.** When landlord and caretaker disagree over an expense or a payment, the activity log helps but isn't a resolution process. Design a light one before Phase 2.

---

*Next concrete step is not more planning — it's the Phase 0 pilot. The build starts when ≥4 landlords have paid.*
