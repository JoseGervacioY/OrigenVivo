-- Add public seller location details to existing Supabase projects.
alter table public.profiles
  add column if not exists vendor_location_type text,
  add column if not exists address text,
  add column if not exists latitude double precision,
  add column if not exists longitude double precision;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_vendor_location_type_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_vendor_location_type_check
      check (vendor_location_type in ('local_fisico', 'ambulante'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_location_coordinates_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_location_coordinates_check
      check ((latitude is null) = (longitude is null));
  end if;
end;
$$;

create or replace function public.handle_new_user()
returns trigger as $$
declare
  assigned_role text;
  raw_role text;
begin
  raw_role := new.raw_user_meta_data->>'role';

  if raw_role in ('cliente', 'vendedor') then
    assigned_role := raw_role;
  else
    assigned_role := 'cliente';
  end if;

  insert into public.profiles (
    id,
    name,
    email,
    role,
    phone,
    business_name,
    producer_type,
    community,
    vendor_location_type,
    address,
    latitude,
    longitude,
    description,
    vendor_status
  ) values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Usuario'),
    new.email,
    assigned_role,
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'businessName',
    new.raw_user_meta_data->>'producerType',
    new.raw_user_meta_data->>'community',
    new.raw_user_meta_data->>'vendorLocationType',
    new.raw_user_meta_data->>'address',
    nullif(new.raw_user_meta_data->>'latitude', '')::double precision,
    nullif(new.raw_user_meta_data->>'longitude', '')::double precision,
    new.raw_user_meta_data->>'description',
    case when assigned_role = 'vendedor' then 'pendiente' else null end
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;
