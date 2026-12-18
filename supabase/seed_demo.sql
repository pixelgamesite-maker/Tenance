-- Optional: give a freshly created account the demo portfolio to click around.
-- Run AFTER you have signed up and signed in once (that creates your profile).
--
-- 1) Find your user id in Supabase: Authentication → Users.
-- 2) In the SQL editor run:  select tenance_seed_demo('<your-user-uuid>');
--
-- Idempotent: does nothing if that user already owns properties.

create or replace function tenance_seed_demo(p_owner uuid)
returns text
language plpgsql
security definer
as $$
declare
  v_sunrise uuid;
  v_palm    uuid;
  u_s1 uuid; u_s2 uuid; u_s4 uuid; u_p1 uuid; u_p3 uuid;
  l_s2 uuid; l_s4 uuid;
begin
  if not exists (select 1 from profiles where id = p_owner) then
    return 'No profile for that user yet — sign in once first.';
  end if;
  if exists (select 1 from properties where owner_id = p_owner) then
    return 'User already has properties — nothing to seed.';
  end if;

  insert into properties (owner_id, name, area, city, state)
    values (p_owner, 'Sunrise Apartments', 'Rumuola', 'Port Harcourt', 'Rivers')
    returning id into v_sunrise;
  insert into properties (owner_id, name, area, city, state)
    values (p_owner, 'Palm Court', 'Woji', 'Port Harcourt', 'Rivers')
    returning id into v_palm;

  insert into property_members (property_id, user_id, role) values
    (v_sunrise, p_owner, 'landlord'),
    (v_palm,    p_owner, 'landlord');

  insert into units (property_id, label, bedrooms, rent_amount, status) values
    (v_sunrise, 'Flat 1', 2, 800000, 'occupied') returning id into u_s1;
  insert into units (property_id, label, bedrooms, rent_amount, status) values
    (v_sunrise, 'Flat 2', 2, 800000, 'occupied') returning id into u_s2;
  insert into units (property_id, label, bedrooms, rent_amount, status)
    values (v_sunrise, 'Flat 3', 1, 600000, 'vacant');
  insert into units (property_id, label, bedrooms, rent_amount, status) values
    (v_sunrise, 'Flat 4', 3, 1100000, 'occupied') returning id into u_s4;
  insert into units (property_id, label, bedrooms, rent_amount, status) values
    (v_palm, 'Unit A', 1, 650000, 'occupied') returning id into u_p1;
  insert into units (property_id, label, bedrooms, rent_amount, status)
    values (v_palm, 'Unit B', 2, 900000, 'maintenance');
  insert into units (property_id, label, bedrooms, rent_amount, status) values
    (v_palm, 'Unit C', 2, 900000, 'occupied') returning id into u_p3;

  insert into leases (unit_id, tenant_name, rent_amount, start_date, due_date) values
    (u_s1, 'Ada Obi',      800000,  '2026-08-03', '2027-08-03');
  insert into leases (unit_id, tenant_name, rent_amount, start_date, due_date) values
    (u_s2, 'Emeka Nwosu',  800000,  '2026-02-15', '2027-02-15') returning id into l_s2;
  insert into leases (unit_id, tenant_name, rent_amount, start_date, due_date) values
    (u_s4, 'Bisi Adeyemi', 1100000, '2025-11-30', '2026-11-30') returning id into l_s4;
  insert into leases (unit_id, tenant_name, rent_amount, start_date, due_date) values
    (u_p1, 'Tunde Bello',  650000,  '2026-06-01', '2027-06-01');
  insert into leases (unit_id, tenant_name, rent_amount, start_date, due_date) values
    (u_p3, 'Grace Eze',    900000,  '2026-09-20', '2027-09-20');

  -- l_s2 (due soon) and l_s4 (overdue) intentionally left unconfirmed.
  insert into repair_requests (unit_id, description, reported_by, estimated_cost, status)
    values (u_s2, 'Leaking kitchen pipe', p_owner, 35000, 'reviewed');

  insert into activity_logs (actor_id, action, entity, property_id)
    values (p_owner, 'Seeded demo portfolio', 'property', v_sunrise);

  return 'Demo portfolio created.';
end;
$$;
