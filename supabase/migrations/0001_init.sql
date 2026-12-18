-- Tenance core schema (Phase 1 / MVP)
-- PostgreSQL + Supabase. Authorization lives here, at the data layer, via
-- Row-Level Security — not only in the UI. See PRODUCT.md §7.
--
-- Roles on a property are modelled through property_members, so one person can
-- be a landlord on one property and a caretaker on another. Tenants are linked
-- through leases, not through membership.

-- ---------- enums ----------
create type member_role   as enum ('landlord', 'manager', 'caretaker');
create type unit_status   as enum ('vacant', 'occupied', 'maintenance', 'reserved');
create type lease_status  as enum ('active', 'ended');
create type repair_status as enum ('submitted','reviewed','approved','assigned','in_progress','completed','confirmed');
create type expense_status as enum ('pending', 'approved', 'rejected');

-- ---------- profiles ----------
-- Extends Supabase auth.users (1:1). Never store passwords here.
create table profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null,
  phone       text,
  locale      text not null default 'en-NG',
  home_currency text not null default 'NGN',
  created_at  timestamptz not null default now()
);

-- ---------- properties ----------
create table properties (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references profiles (id),
  name       text not null,
  area       text,
  city       text,
  state      text,
  created_at timestamptz not null default now()
);
create index on properties (owner_id);

-- ---------- property_members ----------
-- Who may act on a property, and in what role. The owner is also inserted here
-- as a 'landlord' row so membership checks are uniform.
create table property_members (
  property_id uuid not null references properties (id) on delete cascade,
  user_id     uuid not null references profiles (id) on delete cascade,
  role        member_role not null,
  can_approve boolean not null default false, -- managers: approve expenses/record payments
  created_at  timestamptz not null default now(),
  primary key (property_id, user_id, role)
);
create index on property_members (user_id);

-- ---------- units ----------
create table units (
  id          uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties (id) on delete cascade,
  label       text not null,
  bedrooms    int not null default 0,
  rent_amount numeric(14,2) not null default 0,
  status      unit_status not null default 'vacant',
  created_at  timestamptz not null default now()
);
create index on units (property_id);

-- ---------- leases ----------
-- A unit has many leases over its lifetime; history is preserved by never
-- deleting ended leases.
create table leases (
  id          uuid primary key default gen_random_uuid(),
  unit_id     uuid not null references units (id) on delete cascade,
  tenant_id   uuid references profiles (id),      -- nullable: tenant may not have an account yet
  tenant_name text not null,                      -- captured even without an account
  rent_amount numeric(14,2) not null,
  currency    text not null default 'NGN',
  start_date  date not null,
  due_date    date not null,
  status      lease_status not null default 'active',
  created_at  timestamptz not null default now()
);
create index on leases (unit_id);
create index on leases (tenant_id);

-- ---------- payments ----------
-- confirmed_by NULL = not paid. A payment is NEVER confirmed from a screenshot;
-- only a landlord/authorized manager (or a verified gateway, later) sets it.
create table payments (
  id           uuid primary key default gen_random_uuid(),
  lease_id     uuid not null references leases (id) on delete cascade,
  amount       numeric(14,2) not null,
  period       text not null,
  method       text,
  confirmed_by uuid references profiles (id),
  confirmed_at timestamptz,
  created_at   timestamptz not null default now()
);
create index on payments (lease_id);

-- ---------- repair_requests ----------
create table repair_requests (
  id             uuid primary key default gen_random_uuid(),
  unit_id        uuid not null references units (id) on delete cascade,
  reported_by    uuid references profiles (id),
  description    text not null,
  media          text[] not null default '{}',
  priority       text,
  estimated_cost numeric(14,2),
  approved_by    uuid references profiles (id),
  status         repair_status not null default 'submitted',
  created_at     timestamptz not null default now()
);
create index on repair_requests (unit_id);

-- ---------- expenses ----------
create table expenses (
  id           uuid primary key default gen_random_uuid(),
  property_id  uuid not null references properties (id) on delete cascade,
  unit_id      uuid references units (id) on delete set null,
  description  text not null,
  amount       numeric(14,2) not null,
  submitted_by uuid references profiles (id),
  receipt_url  text,
  approved_by  uuid references profiles (id),
  status       expense_status not null default 'pending',
  created_at   timestamptz not null default now()
);
create index on expenses (property_id);

-- ---------- inspections ----------
create table inspections (
  id           uuid primary key default gen_random_uuid(),
  unit_id      uuid not null references units (id) on delete cascade,
  inspector_id uuid references profiles (id),
  notes        text,
  media        text[] not null default '{}',
  inspected_on date not null default current_date,
  created_at   timestamptz not null default now()
);
create index on inspections (unit_id);

-- ---------- activity_logs ----------
-- Append-only. Corrections are new rows; nothing here is updated or deleted.
create table activity_logs (
  id          uuid primary key default gen_random_uuid(),
  actor_id    uuid references profiles (id),
  action      text not null,
  entity      text not null,
  entity_id   uuid,
  property_id uuid references properties (id) on delete cascade,
  old_value   jsonb,
  new_value   jsonb,
  at          timestamptz not null default now()
);
create index on activity_logs (property_id, at desc);

-- ---------- notifications ----------
create table notifications (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references profiles (id) on delete cascade,
  type          text not null,
  channel       text not null,         -- 'in_app' | 'sms' | 'whatsapp' | 'email'
  payload       jsonb not null default '{}',
  scheduled_for timestamptz,
  sent_at       timestamptz,
  created_at    timestamptz not null default now()
);
create index on notifications (user_id);

-- =====================================================================
-- Row-Level Security
-- =====================================================================
alter table profiles          enable row level security;
alter table properties        enable row level security;
alter table property_members  enable row level security;
alter table units             enable row level security;
alter table leases            enable row level security;
alter table payments          enable row level security;
alter table repair_requests   enable row level security;
alter table expenses          enable row level security;
alter table inspections       enable row level security;
alter table activity_logs     enable row level security;
alter table notifications     enable row level security;

-- Helper: is the current user a member of this property (any role)?
create or replace function is_member(p_property uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from property_members m
    where m.property_id = p_property and m.user_id = auth.uid()
  );
$$;

-- Helper: does the current user hold an approving role on this property?
create or replace function can_approve(p_property uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from property_members m
    where m.property_id = p_property
      and m.user_id = auth.uid()
      and (m.role = 'landlord' or (m.role = 'manager' and m.can_approve))
  );
$$;

-- profiles: a user sees and edits only their own row.
create policy profiles_self on profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

-- properties: members can read; only the owner can change.
create policy properties_read on properties
  for select using (is_member(id));
create policy properties_write on properties
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- property_members: members can read the roster; only the owner manages it.
create policy members_read on property_members
  for select using (is_member(property_id));
create policy members_write on property_members
  for all using (
    exists (select 1 from properties p where p.id = property_id and p.owner_id = auth.uid())
  );

-- units: members read; approvers write.
create policy units_read on units
  for select using (is_member(property_id));
create policy units_write on units
  for all using (can_approve(property_id)) with check (can_approve(property_id));

-- leases: property members, OR the tenant on the lease.
create policy leases_read on leases
  for select using (
    tenant_id = auth.uid()
    or exists (select 1 from units u where u.id = unit_id and is_member(u.property_id))
  );
create policy leases_write on leases
  for all using (
    exists (select 1 from units u where u.id = unit_id and can_approve(u.property_id))
  );

-- payments: tenant on the lease can read; only approvers can write/confirm.
create policy payments_read on payments
  for select using (
    exists (
      select 1 from leases l where l.id = lease_id
      and (l.tenant_id = auth.uid()
           or exists (select 1 from units u where u.id = l.unit_id and is_member(u.property_id)))
    )
  );
create policy payments_write on payments
  for all using (
    exists (select 1 from leases l join units u on u.id = l.unit_id
            where l.id = lease_id and can_approve(u.property_id))
  );

-- repair_requests: members read; members (incl. caretaker/tenant) may file;
-- approvers move status/approve cost.
create policy repairs_read on repair_requests
  for select using (
    exists (select 1 from units u where u.id = unit_id and is_member(u.property_id))
  );
create policy repairs_insert on repair_requests
  for insert with check (
    exists (select 1 from units u where u.id = unit_id and is_member(u.property_id))
  );
create policy repairs_update on repair_requests
  for update using (
    exists (select 1 from units u where u.id = unit_id and can_approve(u.property_id))
  );

-- expenses: members read & submit; only approvers approve (status change).
create policy expenses_read on expenses
  for select using (is_member(property_id));
create policy expenses_insert on expenses
  for insert with check (is_member(property_id));
create policy expenses_update on expenses
  for update using (can_approve(property_id));

-- inspections: members read & submit.
create policy inspections_read on inspections
  for select using (
    exists (select 1 from units u where u.id = unit_id and is_member(u.property_id))
  );
create policy inspections_insert on inspections
  for insert with check (
    exists (select 1 from units u where u.id = unit_id and is_member(u.property_id))
  );

-- activity_logs: members read; append-only (insert only, no update/delete policy).
create policy activity_read on activity_logs
  for select using (property_id is not null and is_member(property_id));
create policy activity_insert on activity_logs
  for insert with check (property_id is null or is_member(property_id));

-- notifications: a user sees only their own.
create policy notifications_self on notifications
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
