-- Vape am Dom · Shop-Backend (Prototyp)
create extension if not exists pgcrypto with schema extensions;

create table public.settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
insert into public.settings(key,value) values
 ('pickup_discount_percent','10'::jsonb),
 ('restricted_enabled','false'::jsonb),
 ('shop_open','true'::jsonb),
 ('min_prep_minutes','20'::jsonb),
 ('pickup_note','"Abholung im Laden · Marktstraße 5, 99084 Erfurt"'::jsonb);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  description text check (description is null or char_length(description) <= 240),
  category text not null check (category in ('eis','softeis','getraenke','snacks','sonstiges')),
  price_cents int check (price_cents is null or price_cents >= 0),
  active boolean not null default false,
  restricted boolean not null default false,
  sort int not null default 100,
  created_at timestamptz not null default now(),
  constraint active_needs_price check (not active or price_cents is not null)
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null check (phone ~ '^\+?[0-9][0-9 ()/.-]{5,19}$'),
  email text not null,
  age_confirmed boolean not null default false,
  marketing_ok boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity,
  user_id uuid not null references auth.users(id),
  status text not null default 'neu' check (status in ('neu','freigegeben','bereit','abgeholt','abgelehnt','storniert')),
  subtotal_cents int not null,
  discount_cents int not null,
  total_cents int not null,
  discount_percent numeric not null default 0,
  pickup_at timestamptz,
  note text check (note is null or char_length(note) <= 300),
  contact_name text not null, contact_phone text not null, contact_email text not null,
  has_restricted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.orders(user_id, created_at desc);
create index on public.orders(status, created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null, unit_price_cents int not null,
  qty int not null check (qty between 1 and 20),
  restricted boolean not null default false
);
create index on public.order_items(order_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  channel text not null check (channel in ('email','sms','whatsapp')),
  to_address text not null, subject text, body text not null,
  status text not null default 'queued' check (status in ('queued','sent','error','skipped')),
  error text, created_at timestamptz not null default now(), sent_at timestamptz
);
create index on public.messages(status, created_at desc);

create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now());
create table public.admin_setup (code_hash text primary key);

alter table public.settings enable row level security;
alter table public.products enable row level security;
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.messages enable row level security;
alter table public.admins enable row level security;
alter table public.admin_setup enable row level security;

create function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create function public.setting_bool(k text) returns boolean language sql stable security definer set search_path = public as
$$ select coalesce((select value = 'true'::jsonb from public.settings where key = k), false) $$;

-- Policies
create policy settings_read on public.settings for select using (true);
create policy settings_admin on public.settings for all using (public.is_admin()) with check (public.is_admin());

create policy products_public on public.products for select
  using (active and (not restricted or public.setting_bool('restricted_enabled')));
create policy products_admin on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy profiles_own_read on public.profiles for select using (id = auth.uid());
create policy profiles_own_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin_read on public.profiles for select using (public.is_admin());

create policy orders_own on public.orders for select using (user_id = auth.uid());
create policy orders_admin on public.orders for all using (public.is_admin()) with check (public.is_admin());

create policy items_own on public.order_items for select using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy items_admin on public.order_items for all using (public.is_admin()) with check (public.is_admin());

create policy messages_admin on public.messages for all using (public.is_admin()) with check (public.is_admin());
create policy admins_self on public.admins for select using (user_id = auth.uid() or public.is_admin());

-- Neuer Auth-User -> Profil
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name, phone, email, age_confirmed, marketing_ok)
  values (new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), 'Gast'),
    coalesce(nullif(trim(new.raw_user_meta_data->>'phone'), ''), ''),
    new.email,
    coalesce((new.raw_user_meta_data->>'age_confirmed')::boolean, false),
    coalesce((new.raw_user_meta_data->>'marketing_ok')::boolean, false));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Bestellung aufgeben (Preise und Rabatt werden serverseitig berechnet)
create function public.place_order(p_items jsonb, p_pickup_at timestamptz default null, p_note text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid(); prof public.profiles; it jsonb; prod public.products; q int;
  sub_all int := 0; sub_disc int := 0; pct numeric; disc int; oid uuid; has_r boolean := false;
  prep int; pk timestamptz;
begin
  if uid is null then raise exception 'Bitte anmelden.'; end if;
  select * into prof from public.profiles where id = uid;
  if not found or prof.phone = '' then raise exception 'Profil unvollständig.'; end if;
  if not public.setting_bool('shop_open') then raise exception 'Online-Bestellung ist derzeit pausiert.'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then raise exception 'Warenkorb ungültig.'; end if;
  pct := coalesce((select (value #>> '{}')::numeric from public.settings where key = 'pickup_discount_percent'), 0);
  prep := coalesce((select (value #>> '{}')::int from public.settings where key = 'min_prep_minutes'), 20);
  pk := coalesce(p_pickup_at, now() + make_interval(mins => prep));
  if pk < now() + make_interval(mins => prep - 5) or pk > now() + interval '7 days' then raise exception 'Abholzeit ungültig.'; end if;

  insert into public.orders(user_id, subtotal_cents, discount_cents, total_cents, discount_percent, pickup_at, note, contact_name, contact_phone, contact_email)
  values (uid, 0, 0, 0, 0, pk, nullif(left(trim(coalesce(p_note,'')), 300), ''), prof.full_name, prof.phone, prof.email) returning id into oid;

  for it in select * from jsonb_array_elements(p_items) loop
    q := (it->>'qty')::int;
    if q is null or q < 1 or q > 20 then raise exception 'Menge ungültig.'; end if;
    select * into prod from public.products where id = (it->>'product_id')::uuid and active;
    if not found then raise exception 'Artikel nicht verfügbar.'; end if;
    if prod.restricted then
      if not public.setting_bool('restricted_enabled') then raise exception 'Artikel nicht online bestellbar.'; end if;
      if not prof.age_confirmed then raise exception 'Altersbestätigung (ab 18) erforderlich.'; end if;
      has_r := true;
    end if;
    insert into public.order_items(order_id, product_id, name, unit_price_cents, qty, restricted) values (oid, prod.id, prod.name, prod.price_cents, q, prod.restricted);
    sub_all := sub_all + prod.price_cents * q;
    if not prod.restricted then sub_disc := sub_disc + prod.price_cents * q; end if;
  end loop;

  disc := round(sub_disc * pct / 100.0);
  update public.orders set subtotal_cents = sub_all, discount_cents = disc, total_cents = sub_all - disc, discount_percent = pct, has_restricted = has_r where id = oid;
  return oid;
end $$;

create function public.cancel_order(p_order uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update public.orders set status = 'storniert', updated_at = now() where id = p_order and user_id = auth.uid() and status = 'neu';
  if not found then raise exception 'Bestellung kann nicht mehr storniert werden.'; end if;
end $$;

-- Admin: Status setzen und Nachrichten automatisch vorbereiten
create function public.set_order_status(p_order uuid, p_status text, p_pickup_at timestamptz default null)
returns void language plpgsql security definer set search_path = public as $$
declare o public.orders; subj text; body text; t text; eur text; extra text := '';
begin
  if not public.is_admin() then raise exception 'Nicht erlaubt.'; end if;
  if p_status not in ('freigegeben','bereit','abgeholt','abgelehnt','storniert') then raise exception 'Status ungültig.'; end if;
  update public.orders set status = p_status, pickup_at = coalesce(p_pickup_at, pickup_at), updated_at = now() where id = p_order returning * into o;
  if not found then raise exception 'Bestellung nicht gefunden.'; end if;
  t := to_char(o.pickup_at at time zone 'Europe/Berlin', 'DD.MM.YYYY "um" HH24:MI "Uhr"');
  eur := replace(to_char(o.total_cents / 100.0, 'FM999990.00'), '.', ',') || ' €';
  if o.has_restricted then extra := ' Bitte bringe einen amtlichen Lichtbildausweis mit (Altersnachweis ab 18).'; end if;
  if p_status = 'freigegeben' then
    subj := 'Bestellung #' || o.number || ' bestätigt';
    body := 'Hallo ' || o.contact_name || ', deine Bestellung #' || o.number || ' ist bestätigt. Abholung: ' || t || ', Marktstraße 5, 99084 Erfurt. Gesamt: ' || eur || case when o.discount_cents > 0 then ' (inkl. Abholrabatt)' else '' end || '. Bezahlung bei Abholung.' || extra;
  elsif p_status = 'bereit' then
    subj := 'Bestellung #' || o.number || ' liegt bereit';
    body := 'Hallo ' || o.contact_name || ', deine Bestellung #' || o.number || ' liegt zur Abholung bereit: Marktstraße 5, 99084 Erfurt.' || extra;
  elsif p_status = 'abgelehnt' then
    subj := 'Bestellung #' || o.number || ' leider nicht möglich';
    body := 'Hallo ' || o.contact_name || ', deine Bestellung #' || o.number || ' können wir leider nicht annehmen. Du kannst gern eine neue Bestellung aufgeben oder vorbeikommen.';
  else
    return;
  end if;
  insert into public.messages(order_id, user_id, channel, to_address, subject, body, status) values
    (o.id, o.user_id, 'email', o.contact_email, subj, body, 'queued'),
    (o.id, o.user_id, 'sms', o.contact_phone, null, body, 'queued');
end $$;

create function public.claim_admin(p_code text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Bitte anmelden.'; end if;
  if exists (select 1 from public.admins) then raise exception 'Admin bereits eingerichtet.'; end if;
  if exists (select 1 from public.admin_setup where code_hash = encode(extensions.digest(upper(trim(p_code)), 'sha256'), 'hex')) then
    insert into public.admins(user_id) values (auth.uid());
    delete from public.admin_setup;
    return true;
  end if;
  raise exception 'Code ungültig.';
end $$;

revoke execute on function public.place_order(jsonb, timestamptz, text) from public, anon;
revoke execute on function public.cancel_order(uuid) from public, anon;
revoke execute on function public.set_order_status(uuid, text, timestamptz) from public, anon;
revoke execute on function public.claim_admin(text) from public, anon;
grant execute on function public.place_order(jsonb, timestamptz, text), public.cancel_order(uuid), public.set_order_status(uuid, text, timestamptz), public.claim_admin(text) to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
-- Kund:innen dürfen nur Name, Telefon und Werbe-Einwilligung selbst ändern (E-Mail/Alter nicht)
revoke update on public.profiles from authenticated, anon;
grant update (full_name, phone, marketing_ok) on public.profiles to authenticated;
