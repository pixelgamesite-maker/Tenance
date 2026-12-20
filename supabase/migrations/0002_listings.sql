-- Public marketplace listings, stored in Supabase (replaces the demo seed).
-- Anyone can read published listings; an owner manages their own.

create table listings (
  id             uuid primary key default gen_random_uuid(),
  owner_id       uuid references profiles (id) on delete set null,
  title          text not null,
  type           text not null,            -- self_contained | studio | 1_bed | 2_bed | 3_bed | duplex
  area           text,
  city           text,
  state          text,
  bedrooms       int not null default 0,
  bathrooms      int not null default 0,
  rent           numeric(14,2) not null default 0,   -- annual
  agreement_fee  numeric(14,2) not null default 0,
  legal_fee      numeric(14,2) not null default 0,
  agency_fee     numeric(14,2) not null default 0,
  caution_deposit numeric(14,2) not null default 0,
  available      boolean not null default true,
  managed_by     text,
  verification   text[] not null default '{}',
  amenities      text[] not null default '{}',
  description    text,
  published      boolean not null default false,
  created_at     timestamptz not null default now()
);
create index on listings (city);
create index on listings (published);

alter table listings enable row level security;

-- Public can read only published listings.
create policy listings_public_read on listings
  for select using (published = true);

-- Owner can read all their own (including drafts) and manage them.
create policy listings_owner_all on listings
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
