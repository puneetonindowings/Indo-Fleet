-- ==============================================================================
-- IndoFleet Multi-Driver / Team Lead (TL) Delivery Trips Migration
-- Safe to re-run (idempotent). Run in Supabase SQL Editor.
-- Backend requires SUPABASE_SERVICE_ROLE_KEY; do not add anon policies.
-- ==============================================================================

create table if not exists public.delivery_trips (
  id text primary key,
  order_id text not null references public.delivery_orders(id) on delete cascade,
  trip_number integer not null check (trip_number > 0),
  assigned_driver_id text not null references public.delivery_users(id),
  assigned_driver_name text not null default '',
  assigned_driver_email text not null default '',
  assigned_driver_phone text not null default '',
  vehicle_id text not null default '',
  is_team_lead boolean not null default false,
  created_by_id text references public.delivery_users(id) on delete set null,
  drone_ids text[] not null default '{}',
  serial_range_label text not null default '',
  status text not null default 'assigned'
    check (status in ('assigned', 'in-transit', 'delayed', 'arrived', 'delivered', 'cancelled')),
  inspected_drone_ids text[] not null default '{}',
  hub_inspected_drone_ids text[] not null default '{}',
  latitude double precision,
  longitude double precision,
  altitude_m double precision,
  speed_kmh double precision,
  heading_deg double precision,
  accuracy_m double precision,
  battery_pct double precision,
  last_location_captured_at timestamptz,
  last_location_updated_at timestamptz,
  location_is_live boolean not null default false,
  delivered_at timestamptz,
  trip_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, trip_number)
);

alter table public.delivery_trips enable row level security;

create index if not exists idx_delivery_trips_order_id
  on public.delivery_trips (order_id);

create index if not exists idx_delivery_trips_driver_id
  on public.delivery_trips (assigned_driver_id, status);

create index if not exists idx_delivery_trips_active_status
  on public.delivery_trips (status, updated_at desc)
  where status in ('assigned', 'in-transit', 'delayed', 'arrived');

-- Atomic monotonic GPS update RPC (eliminates race conditions / 409 fights)
create or replace function public.update_trip_live_location(
  p_trip_id text,
  p_driver_id text,
  p_lat double precision,
  p_lng double precision,
  p_altitude_m double precision,
  p_speed_kmh double precision,
  p_heading_deg double precision,
  p_accuracy_m double precision,
  p_battery_pct double precision,
  p_captured_at timestamptz
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  current_trip public.delivery_trips;
  updated_trip public.delivery_trips;
begin
  select * into current_trip
  from public.delivery_trips
  where id = p_trip_id
  for update;

  if not found then
    return jsonb_build_object('outcome', 'not_found');
  end if;

  if current_trip.assigned_driver_id <> p_driver_id then
    return jsonb_build_object('outcome', 'forbidden');
  end if;

  if current_trip.status not in ('assigned', 'in-transit', 'delayed', 'arrived') then
    return jsonb_build_object('outcome', 'inactive', 'status', current_trip.status);
  end if;

  if current_trip.last_location_captured_at is not null
     and p_captured_at <= current_trip.last_location_captured_at then
    return jsonb_build_object(
      'outcome', 'stale',
      'last_location_captured_at', current_trip.last_location_captured_at
    );
  end if;

  update public.delivery_trips
  set
    latitude = p_lat,
    longitude = p_lng,
    altitude_m = p_altitude_m,
    speed_kmh = p_speed_kmh,
    heading_deg = p_heading_deg,
    accuracy_m = p_accuracy_m,
    battery_pct = p_battery_pct,
    last_location_captured_at = p_captured_at,
    last_location_updated_at = now(),
    location_is_live = true,
    status = case when status = 'assigned' then 'in-transit' else status end,
    updated_at = now()
  where id = p_trip_id
  returning * into updated_trip;

  return jsonb_build_object(
    'outcome', 'updated',
    'trip', to_jsonb(updated_trip)
  );
end;
$$;

revoke all on function public.update_trip_live_location(
  text, text, double precision, double precision, double precision,
  double precision, double precision, double precision, double precision, timestamptz
) from public, anon, authenticated;

grant execute on function public.update_trip_live_location(
  text, text, double precision, double precision, double precision,
  double precision, double precision, double precision, double precision, timestamptz
) to service_role;
