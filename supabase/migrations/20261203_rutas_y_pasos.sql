-- Lapticon: new routes (Miami -> Bogotá, Montreal -> Bogotá) and dates for each step.
-- Run once in the Supabase SQL editor. The app keeps working before this runs:
-- Bogotá -> Montreal works as today, and the new routes ask for this update.

-- Which route a request travels on. Existing rows are Bogotá -> Montreal.
alter table public.requests
  add column if not exists route text not null default 'BOG-YUL';
alter table public.requests drop constraint if exists requests_route_check;
alter table public.requests add constraint requests_route_check
  check (route in ('BOG-YUL', 'YUL-BOG', 'MIA-BOG'));

-- Payment currency: CAD between Bogotá and Montreal, USD on Miami -> Bogotá.
alter table public.requests
  add column if not exists offer_currency text not null default 'CAD'
  check (offer_currency in ('CAD', 'USD'));

-- Item value may now be in USD (Miami purchases).
alter table public.requests drop constraint if exists requests_item_currency_check;
alter table public.requests add constraint requests_item_currency_check
  check (item_currency in ('COP', 'CAD', 'USD'));

-- Miami -> Bogotá carries small electronics ("tech").
alter table public.requests drop constraint if exists requests_category_check;
alter table public.requests add constraint requests_category_check
  check (category in ('sweets', 'coffee', 'gift', 'medicine', 'dairy', 'tech', 'other'));

-- Dates for the step-by-step timeline.
alter table public.requests add column if not exists handed_over_at timestamptz;
alter table public.requests add column if not exists in_transit_at timestamptz;

-- Trips already have origin/destination; allow the three routes.
alter table public.trips drop constraint if exists trips_route_check;
alter table public.trips add constraint trips_route_check
  check ((origin, destination) in (('BOG', 'YUL'), ('YUL', 'BOG'), ('MIA', 'BOG')));

-- Record when each step happens.
create or replace function public.stamp_request_steps()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'handed_over' and old.status <> 'handed_over' then new.handed_over_at = now(); end if;
  if new.status = 'in_transit' and old.status <> 'in_transit' then new.in_transit_at = now(); end if;
  if new.status = 'open' then new.handed_over_at = null; new.in_transit_at = null; end if;
  return new;
end;
$$;

drop trigger if exists stamp_request_steps on public.requests;
create trigger stamp_request_steps
  before update of status on public.requests
  for each row execute function public.stamp_request_steps();
